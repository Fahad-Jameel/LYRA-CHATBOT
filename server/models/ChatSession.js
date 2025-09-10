const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    trim: true
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  sentiment: {
    emotion: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'frustrated', 'confused', 'neutral', 'excited', 'worried'],
      default: 'neutral'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    scores: {
      positive: { type: Number, min: 0, max: 1, default: 0 },
      negative: { type: Number, min: 0, max: 1, default: 0 },
      neutral: { type: Number, min: 0, max: 1, default: 0 }
    }
  },
  responseTone: {
    type: String,
    enum: ['empathetic', 'supportive', 'cheerful', 'professional', 'neutral'],
    default: 'neutral'
  }
});

const chatSessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: String,
    required: true
  },
  messages: [messageSchema],
  overallSentiment: {
    dominant: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'frustrated', 'confused', 'neutral', 'excited', 'worried'],
      default: 'neutral'
    },
    averageConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    sentimentTrend: {
      type: String,
      enum: ['improving', 'declining', 'stable'],
      default: 'stable'
    }
  },
  escalationRequired: {
    type: Boolean,
    default: false
  },
  escalationReason: {
    type: String,
    enum: ['high_frustration', 'suicidal_ideation', 'technical_issue', 'billing_issue', 'other'],
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  endedAt: {
    type: Date,
    default: null
  }
});

// Update the updatedAt field before saving
chatSessionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Index for efficient queries
chatSessionSchema.index({ sessionId: 1 });
chatSessionSchema.index({ userId: 1 });
chatSessionSchema.index({ createdAt: -1 });
chatSessionSchema.index({ 'overallSentiment.dominant': 1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
