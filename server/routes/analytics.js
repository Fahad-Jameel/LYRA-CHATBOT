const express = require('express');
const router = express.Router();
const ChatSession = require('../models/ChatSession');
const SentimentAnalytics = require('../models/SentimentAnalytics');
const { validateAnalyticsQuery } = require('../middleware/validation');

/**
 * GET /api/analytics/sentiment-trends/:userId
 * Get sentiment trends for a user
 */
router.get('/sentiment-trends/:userId', validateAnalyticsQuery, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 7 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const sessions = await ChatSession.find({
      userId,
      createdAt: { $gte: startDate }
    }).select('overallSentiment createdAt messages');
    
    // Calculate daily sentiment trends
    const dailyTrends = {};
    const emotionCounts = {};
    
    sessions.forEach(session => {
      const date = session.createdAt.toISOString().split('T')[0];
      
      if (!dailyTrends[date]) {
        dailyTrends[date] = {
          date,
          totalSessions: 0,
          dominantEmotions: {},
          averageConfidence: 0,
          escalationCount: 0
        };
      }
      
      dailyTrends[date].totalSessions++;
      dailyTrends[date].dominantEmotions[session.overallSentiment.dominant] = 
        (dailyTrends[date].dominantEmotions[session.overallSentiment.dominant] || 0) + 1;
      dailyTrends[date].averageConfidence += session.overallSentiment.averageConfidence;
      
      if (session.escalationRequired) {
        dailyTrends[date].escalationCount++;
      }
      
      // Count emotions across all messages
      session.messages.forEach(msg => {
        if (msg.sentiment && msg.sentiment.emotion) {
          emotionCounts[msg.sentiment.emotion] = 
            (emotionCounts[msg.sentiment.emotion] || 0) + 1;
        }
      });
    });
    
    // Calculate averages
    Object.keys(dailyTrends).forEach(date => {
      const dayData = dailyTrends[date];
      dayData.averageConfidence = dayData.averageConfidence / dayData.totalSessions;
    });
    
    res.json({
      success: true,
      data: {
        dailyTrends: Object.values(dailyTrends),
        overallEmotionDistribution: emotionCounts,
        period: `${days} days`,
        totalSessions: sessions.length
      }
    });
  } catch (error) {
    console.error('Get sentiment trends error:', error);
    res.status(500).json({ 
      error: 'Failed to get sentiment trends',
      message: error.message 
    });
  }
});

/**
 * GET /api/analytics/emotion-insights/:userId
 * Get detailed emotion insights for a user
 */
router.get('/emotion-insights/:userId', validateAnalyticsQuery, async (req, res) => {
  try {
    const { userId } = req.params;
    const { timeframe = 'week' } = req.query;
    
    let startDate = new Date();
    switch (timeframe) {
      case 'day':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }
    
    const sessions = await ChatSession.find({
      userId,
      createdAt: { $gte: startDate }
    });
    
    // Analyze emotion patterns
    const emotionAnalysis = {
      dominantEmotion: 'neutral',
      emotionalVolatility: 0,
      supportNeeded: false,
      emotionTransitions: [],
      peakEmotions: [],
      escalationTriggers: []
    };
    
    const emotionCounts = {};
    const emotionScores = [];
    const escalationReasons = {};
    
    sessions.forEach(session => {
      // Count dominant emotions
      emotionCounts[session.overallSentiment.dominant] = 
        (emotionCounts[session.overallSentiment.dominant] || 0) + 1;
      
      // Track emotion scores
      emotionScores.push(session.overallSentiment.averageConfidence);
      
      // Track escalation reasons
      if (session.escalationRequired && session.escalationReason) {
        escalationReasons[session.escalationReason] = 
          (escalationReasons[session.escalationReason] || 0) + 1;
      }
      
      // Analyze emotion transitions within sessions
      const messages = session.messages.filter(msg => msg.sentiment);
      for (let i = 1; i < messages.length; i++) {
        const prevEmotion = messages[i-1].sentiment.emotion;
        const currEmotion = messages[i].sentiment.emotion;
        if (prevEmotion !== currEmotion) {
          emotionAnalysis.emotionTransitions.push({
            from: prevEmotion,
            to: currEmotion,
            timestamp: messages[i].timestamp
          });
        }
      }
    });
    
    // Calculate dominant emotion
    emotionAnalysis.dominantEmotion = Object.keys(emotionCounts).reduce((a, b) => 
      emotionCounts[a] > emotionCounts[b] ? a : b
    );
    
    // Calculate emotional volatility
    if (emotionScores.length > 1) {
      const mean = emotionScores.reduce((a, b) => a + b, 0) / emotionScores.length;
      const variance = emotionScores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / emotionScores.length;
      emotionAnalysis.emotionalVolatility = Math.sqrt(variance);
    }
    
    // Determine if support is needed
    const negativeEmotions = ['sad', 'angry', 'frustrated', 'worried'];
    const negativeCount = negativeEmotions.reduce((sum, emotion) => 
      sum + (emotionCounts[emotion] || 0), 0);
    emotionAnalysis.supportNeeded = negativeCount > sessions.length * 0.3;
    
    // Get peak emotions (emotions with highest confidence)
    const peakEmotions = sessions
      .filter(s => s.overallSentiment.averageConfidence > 0.7)
      .map(s => ({
        emotion: s.overallSentiment.dominant,
        confidence: s.overallSentiment.averageConfidence,
        timestamp: s.createdAt
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
    
    emotionAnalysis.peakEmotions = peakEmotions;
    emotionAnalysis.escalationTriggers = Object.keys(escalationReasons).map(reason => ({
      reason,
      count: escalationReasons[reason]
    }));
    
    res.json({
      success: true,
      data: {
        emotionAnalysis,
        emotionDistribution: emotionCounts,
        timeframe,
        totalSessions: sessions.length
      }
    });
  } catch (error) {
    console.error('Get emotion insights error:', error);
    res.status(500).json({ 
      error: 'Failed to get emotion insights',
      message: error.message 
    });
  }
});

/**
 * GET /api/analytics/response-effectiveness/:userId
 * Analyze response effectiveness
 */
router.get('/response-effectiveness/:userId', validateAnalyticsQuery, async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 7 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const sessions = await ChatSession.find({
      userId,
      createdAt: { $gte: startDate }
    });
    
    const responseAnalysis = {
      toneEffectiveness: {},
      averageResponseTime: 0,
      userSatisfaction: 0,
      escalationRate: 0
    };
    
    const toneCounts = {};
    const toneOutcomes = {};
    let totalResponseTime = 0;
    let responseCount = 0;
    let escalationCount = 0;
    
    sessions.forEach(session => {
      if (session.escalationRequired) escalationCount++;
      
      session.messages.forEach((msg, index) => {
        if (msg.sender === 'bot' && msg.responseTone) {
          toneCounts[msg.responseTone] = (toneCounts[msg.responseTone] || 0) + 1;
          
          // Analyze tone effectiveness based on subsequent user messages
          if (index < session.messages.length - 1) {
            const nextUserMsg = session.messages[index + 1];
            if (nextUserMsg.sender === 'user' && nextUserMsg.sentiment) {
              const outcome = nextUserMsg.sentiment.scores.compound > 0 ? 'positive' : 'negative';
              if (!toneOutcomes[msg.responseTone]) {
                toneOutcomes[msg.responseTone] = { positive: 0, negative: 0 };
              }
              toneOutcomes[msg.responseTone][outcome]++;
            }
          }
          
          // Calculate response time (simplified)
          if (index > 0) {
            const prevMsg = session.messages[index - 1];
            const responseTime = msg.timestamp - prevMsg.timestamp;
            totalResponseTime += responseTime;
            responseCount++;
          }
        }
      });
    });
    
    // Calculate tone effectiveness
    Object.keys(toneOutcomes).forEach(tone => {
      const outcomes = toneOutcomes[tone];
      const total = outcomes.positive + outcomes.negative;
      responseAnalysis.toneEffectiveness[tone] = {
        effectiveness: total > 0 ? (outcomes.positive / total) * 100 : 0,
        totalResponses: total,
        positiveOutcomes: outcomes.positive,
        negativeOutcomes: outcomes.negative
      };
    });
    
    responseAnalysis.averageResponseTime = responseCount > 0 ? totalResponseTime / responseCount : 0;
    responseAnalysis.escalationRate = sessions.length > 0 ? (escalationCount / sessions.length) * 100 : 0;
    
    // Calculate user satisfaction based on sentiment trends
    const sentimentScores = sessions.map(s => s.overallSentiment.averageConfidence);
    responseAnalysis.userSatisfaction = sentimentScores.length > 0 ? 
      (sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length) * 100 : 0;
    
    res.json({
      success: true,
      data: {
        responseAnalysis,
        period: `${days} days`,
        totalSessions: sessions.length
      }
    });
  } catch (error) {
    console.error('Get response effectiveness error:', error);
    res.status(500).json({ 
      error: 'Failed to get response effectiveness',
      message: error.message 
    });
  }
});

/**
 * POST /api/analytics/update-daily
 * Update daily sentiment analytics (called by cron job)
 */
router.post('/update-daily', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Get all sessions from today
    const sessions = await ChatSession.find({
      createdAt: { $gte: today, $lt: tomorrow }
    });
    
    // Group by user
    const userStats = {};
    
    sessions.forEach(session => {
      const userId = session.userId;
      if (!userStats[userId]) {
        userStats[userId] = {
          totalMessages: 0,
          sentimentDistribution: {},
          totalConfidence: 0,
          escalationCount: 0
        };
      }
      
      userStats[userId].totalMessages += session.messages.length;
      userStats[userId].totalConfidence += session.overallSentiment.averageConfidence;
      
      if (session.escalationRequired) {
        userStats[userId].escalationCount++;
      }
      
      // Count emotions
      session.messages.forEach(msg => {
        if (msg.sentiment && msg.sentiment.emotion) {
          const emotion = msg.sentiment.emotion;
          userStats[userId].sentimentDistribution[emotion] = 
            (userStats[userId].sentimentDistribution[emotion] || 0) + 1;
        }
      });
    });
    
    // Update analytics for each user
    const updatePromises = Object.keys(userStats).map(async (userId) => {
      const stats = userStats[userId];
      const averageConfidence = stats.totalMessages > 0 ? 
        stats.totalConfidence / stats.totalMessages : 0;
      
      await SentimentAnalytics.findOneAndUpdate(
        { userId, date: today },
        {
          $set: {
            dailyStats: {
              totalMessages: stats.totalMessages,
              sentimentDistribution: stats.sentimentDistribution,
              averageConfidence,
              escalationCount: stats.escalationCount
            }
          }
        },
        { upsert: true, new: true }
      );
    });
    
    await Promise.all(updatePromises);
    
    res.json({
      success: true,
      message: 'Daily analytics updated successfully',
      usersUpdated: Object.keys(userStats).length
    });
  } catch (error) {
    console.error('Update daily analytics error:', error);
    res.status(500).json({ 
      error: 'Failed to update daily analytics',
      message: error.message 
    });
  }
});

module.exports = router;
