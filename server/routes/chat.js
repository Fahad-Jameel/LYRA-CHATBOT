const express = require('express');
const router = express.Router();
const ChatSession = require('../models/ChatSession');
const sentimentService = require('../services/sentimentService');
const geminiService = require('../services/geminiService');
const { validateCreateSession, validateSendMessage } = require('../middleware/validation');

/**
 * POST /api/chat/session
 * Create a new chat session
 */
router.post('/session', validateCreateSession, async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ 
        error: 'User ID is required' 
      });
    }

    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newSession = new ChatSession({
      sessionId,
      userId,
      messages: [],
      overallSentiment: {
        dominant: 'neutral',
        averageConfidence: 0.5,
        sentimentTrend: 'stable'
      }
    });

    await newSession.save();
    
    res.json({
      success: true,
      data: {
        sessionId,
        userId,
        createdAt: newSession.createdAt
      }
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ 
      error: 'Failed to create chat session',
      message: error.message 
    });
  }
});

/**
 * POST /api/chat/message
 * Send a message and get AI response
 */
router.post('/message', validateSendMessage, async (req, res) => {
  try {
    const { sessionId, message, userId } = req.body;
    
    if (!sessionId || !message || !userId) {
      return res.status(400).json({ 
        error: 'Session ID, message, and user ID are required' 
      });
    }

    // Find the chat session
    const session = await ChatSession.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ 
        error: 'Chat session not found' 
      });
    }

    // Analyze sentiment of user message
    const sentimentResult = await sentimentService.analyzeSentiment(message);
    
    // Add user message to session
    const userMessage = {
      content: message,
      sender: 'user',
      timestamp: new Date(),
      sentiment: {
        emotion: sentimentResult.emotion,
        confidence: sentimentResult.confidence,
        scores: sentimentResult.scores
      }
    };

    session.messages.push(userMessage);

    // Generate AI response using Gemini
    const conversationHistory = session.messages.slice(-10); // Last 10 messages for context
    const aiResponse = await geminiService.generateResponse(
      message, 
      sentimentResult, 
      conversationHistory
    );

    // Add AI response to session
    const botMessage = {
      content: aiResponse.content,
      sender: 'bot',
      timestamp: new Date(),
      responseTone: aiResponse.tone
    };

    session.messages.push(botMessage);

    // Update overall sentiment
    await updateOverallSentiment(session);

    // Check for escalation needs
    const escalationCheck = sentimentService.needsEscalation(sentimentResult, session.messages);
    if (escalationCheck.required) {
      session.escalationRequired = true;
      session.escalationReason = escalationCheck.reason;
    }

    await session.save();

    res.json({
      success: true,
      data: {
        userMessage: {
          content: userMessage.content,
          timestamp: userMessage.timestamp,
          sentiment: userMessage.sentiment
        },
        botResponse: {
          content: botMessage.content,
          timestamp: botMessage.timestamp,
          tone: botMessage.responseTone
        },
        session: {
          sessionId: session.sessionId,
          escalationRequired: session.escalationRequired,
          escalationReason: session.escalationReason
        }
      }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      message: error.message 
    });
  }
});

/**
 * GET /api/chat/session/:sessionId
 * Get chat session details
 */
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ 
        error: 'User ID is required' 
      });
    }

    const session = await ChatSession.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ 
        error: 'Chat session not found' 
      });
    }

    res.json({
      success: true,
      data: {
        sessionId: session.sessionId,
        userId: session.userId,
        messages: session.messages,
        overallSentiment: session.overallSentiment,
        escalationRequired: session.escalationRequired,
        escalationReason: session.escalationReason,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt
      }
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ 
      error: 'Failed to get chat session',
      message: error.message 
    });
  }
});

/**
 * GET /api/chat/sessions/:userId
 * Get all chat sessions for a user
 */
router.get('/sessions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 10, offset = 0 } = req.query;
    
    const sessions = await ChatSession.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .select('sessionId createdAt updatedAt overallSentiment escalationRequired messages');
    
    res.json({
      success: true,
      data: {
        sessions,
        count: sessions.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ 
      error: 'Failed to get chat sessions',
      message: error.message 
    });
  }
});

/**
 * PUT /api/chat/session/:sessionId/end
 * End a chat session
 */
router.put('/session/:sessionId/end', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ 
        error: 'User ID is required' 
      });
    }

    const session = await ChatSession.findOne({ sessionId, userId });
    if (!session) {
      return res.status(404).json({ 
        error: 'Chat session not found' 
      });
    }

    session.endedAt = new Date();
    await session.save();

    res.json({
      success: true,
      data: {
        sessionId: session.sessionId,
        endedAt: session.endedAt
      }
    });
  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({ 
      error: 'Failed to end chat session',
      message: error.message 
    });
  }
});

/**
 * Helper function to update overall sentiment
 */
async function updateOverallSentiment(session) {
  const messages = session.messages.filter(msg => msg.sentiment);
  
  if (messages.length === 0) return;

  // Calculate dominant emotion
  const emotionCounts = {};
  let totalConfidence = 0;
  
  messages.forEach(msg => {
    const emotion = msg.sentiment.emotion;
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    totalConfidence += msg.sentiment.confidence;
  });

  const dominantEmotion = Object.keys(emotionCounts).reduce((a, b) => 
    emotionCounts[a] > emotionCounts[b] ? a : b
  );

  // Calculate sentiment trend
  const recentMessages = messages.slice(-5);
  const olderMessages = messages.slice(-10, -5);
  
  let sentimentTrend = 'stable';
  if (recentMessages.length >= 3 && olderMessages.length >= 3) {
    const recentAvg = recentMessages.reduce((sum, msg) => 
      sum + msg.sentiment.scores.compound, 0) / recentMessages.length;
    const olderAvg = olderMessages.reduce((sum, msg) => 
      sum + msg.sentiment.scores.compound, 0) / olderMessages.length;
    
    if (recentAvg > olderAvg + 0.1) sentimentTrend = 'improving';
    else if (recentAvg < olderAvg - 0.1) sentimentTrend = 'declining';
  }

  session.overallSentiment = {
    dominant: dominantEmotion,
    averageConfidence: totalConfidence / messages.length,
    sentimentTrend
  };
}

module.exports = router;
