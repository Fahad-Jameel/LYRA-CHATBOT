const ChatSession = require('../models/ChatSession');
const sentimentService = require('./sentimentService');
const geminiService = require('./geminiService');

/**
 * Setup Socket.IO handlers for real-time chat
 */
function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);
    
    // Join a chat session
    socket.on('join-session', async (data) => {
      try {
        const { sessionId, userId } = data;
        
        if (!sessionId || !userId) {
          socket.emit('error', { message: 'Session ID and User ID are required' });
          return;
        }
        
        // Verify session exists
        const session = await ChatSession.findOne({ sessionId, userId });
        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }
        
        // Join the session room
        socket.join(sessionId);
        socket.sessionId = sessionId;
        socket.userId = userId;
        
        // Send session data to client
        socket.emit('session-joined', {
          sessionId,
          messages: session.messages,
          overallSentiment: session.overallSentiment
        });
        
        console.log(`👤 User ${userId} joined session ${sessionId}`);
      } catch (error) {
        console.error('Join session error:', error);
        socket.emit('error', { message: 'Failed to join session' });
      }
    });
    
    // Handle new message
    socket.on('send-message', async (data) => {
      try {
        const { message, sessionId, userId } = data;
        
        if (!message || !sessionId || !userId) {
          socket.emit('error', { message: 'Message, session ID, and user ID are required' });
          return;
        }
        
        // Verify session
        const session = await ChatSession.findOne({ sessionId, userId });
        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }
        
        // Analyze sentiment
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
        
        // Emit user message to all clients in the session
        io.to(sessionId).emit('message-received', {
          message: userMessage,
          type: 'user'
        });
        
        // Generate AI response
        const conversationHistory = session.messages.slice(-10);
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
        
        // Check for escalation
        const escalationCheck = sentimentService.needsEscalation(sentimentResult, session.messages);
        if (escalationCheck.required) {
          session.escalationRequired = true;
          session.escalationReason = escalationCheck.reason;
          
          // Notify about escalation
          io.to(sessionId).emit('escalation-required', {
            reason: escalationCheck.reason,
            priority: escalationCheck.priority
          });
        }
        
        await session.save();
        
        // Emit AI response to all clients in the session
        io.to(sessionId).emit('message-received', {
          message: botMessage,
          type: 'bot',
          sentiment: sentimentResult,
          escalationRequired: session.escalationRequired
        });
        
        console.log(`💬 Message processed in session ${sessionId}`);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to process message' });
      }
    });
    
    // Handle typing indicators
    socket.on('typing-start', (data) => {
      const { sessionId } = data;
      if (sessionId) {
        socket.to(sessionId).emit('user-typing', {
          userId: socket.userId,
          isTyping: true
        });
      }
    });
    
    socket.on('typing-stop', (data) => {
      const { sessionId } = data;
      if (sessionId) {
        socket.to(sessionId).emit('user-typing', {
          userId: socket.userId,
          isTyping: false
        });
      }
    });
    
    // Handle sentiment analysis request
    socket.on('analyze-sentiment', async (data) => {
      try {
        const { text } = data;
        
        if (!text) {
          socket.emit('error', { message: 'Text is required for sentiment analysis' });
          return;
        }
        
        const sentimentResult = await sentimentService.analyzeSentiment(text);
        
        socket.emit('sentiment-analyzed', {
          text,
          sentiment: sentimentResult
        });
      } catch (error) {
        console.error('Sentiment analysis error:', error);
        socket.emit('error', { message: 'Failed to analyze sentiment' });
      }
    });
    
    // Handle session end
    socket.on('end-session', async (data) => {
      try {
        const { sessionId, userId } = data;
        
        if (!sessionId || !userId) {
          socket.emit('error', { message: 'Session ID and User ID are required' });
          return;
        }
        
        const session = await ChatSession.findOne({ sessionId, userId });
        if (session) {
          session.endedAt = new Date();
          await session.save();
        }
        
        socket.leave(sessionId);
        socket.emit('session-ended', { sessionId });
        
        console.log(`🔚 Session ${sessionId} ended by user ${userId}`);
      } catch (error) {
        console.error('End session error:', error);
        socket.emit('error', { message: 'Failed to end session' });
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
    });
  });
}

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

module.exports = { setupSocketHandlers };
