const mongoose = require('mongoose');

const sentimentAnalyticsSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  dailyStats: {
    totalMessages: {
      type: Number,
      default: 0
    },
    sentimentDistribution: {
      happy: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      frustrated: { type: Number, default: 0 },
      confused: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
      excited: { type: Number, default: 0 },
      worried: { type: Number, default: 0 }
    },
    averageConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    escalationCount: {
      type: Number,
      default: 0
    }
  },
  weeklyTrend: {
    sentimentScore: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    },
    trendDirection: {
      type: String,
      enum: ['improving', 'declining', 'stable'],
      default: 'stable'
    }
  },
  monthlyInsights: {
    dominantEmotion: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'frustrated', 'confused', 'neutral', 'excited', 'worried'],
      default: 'neutral'
    },
    emotionalVolatility: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    supportNeeded: {
      type: Boolean,
      default: false
    }
  }
});

// Compound index for efficient queries
sentimentAnalyticsSchema.index({ userId: 1, date: -1 });
sentimentAnalyticsSchema.index({ date: -1 });

module.exports = mongoose.model('SentimentAnalytics', sentimentAnalyticsSchema);
