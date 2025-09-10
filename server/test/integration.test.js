const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../index');
const ChatSession = require('../models/ChatSession');
const SentimentAnalytics = require('../models/SentimentAnalytics');

// Test database
const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/emotion-chatbot-test';

describe('Integration Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(TEST_DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    // Clean up test database
    await ChatSession.deleteMany({});
    await SentimentAnalytics.deleteMany({});
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    // Clean up before each test
    await ChatSession.deleteMany({});
    await SentimentAnalytics.deleteMany({});
  });

  describe('Complete Chat Flow', () => {
    test('should create session, send message, and get response', async () => {
      const userId = 'test-user-' + Date.now();
      
      // Create session
      const sessionResponse = await request(app)
        .post('/api/chat/session')
        .send({ userId });
      
      expect(sessionResponse.status).toBe(200);
      const { sessionId } = sessionResponse.body.data;
      
      // Send message
      const messageResponse = await request(app)
        .post('/api/chat/message')
        .send({
          sessionId,
          message: 'I am feeling really happy today!',
          userId
        });
      
      expect(messageResponse.status).toBe(200);
      expect(messageResponse.body.data.userMessage).toBeDefined();
      expect(messageResponse.body.data.botResponse).toBeDefined();
      expect(messageResponse.body.data.userMessage.sentiment).toBeDefined();
      
      // Verify session was saved
      const session = await ChatSession.findOne({ sessionId });
      expect(session).toBeTruthy();
      expect(session.messages).toHaveLength(2); // User message + bot response
    });

    test('should handle negative sentiment and escalation', async () => {
      const userId = 'test-user-' + Date.now();
      
      // Create session
      const sessionResponse = await request(app)
        .post('/api/chat/session')
        .send({ userId });
      
      const { sessionId } = sessionResponse.body.data;
      
      // Send negative message
      const messageResponse = await request(app)
        .post('/api/chat/message')
        .send({
          sessionId,
          message: 'I am extremely frustrated and angry about this terrible service!',
          userId
        });
      
      expect(messageResponse.status).toBe(200);
      
      // Check if escalation was triggered
      const session = await ChatSession.findOne({ sessionId });
      expect(session.escalationRequired).toBe(true);
      expect(session.escalationReason).toBeDefined();
    });
  });

  describe('Analytics Integration', () => {
    test('should track sentiment trends', async () => {
      const userId = 'test-user-' + Date.now();
      
      // Create multiple sessions with different sentiments
      const sessions = [];
      for (let i = 0; i < 3; i++) {
        const sessionResponse = await request(app)
          .post('/api/chat/session')
          .send({ userId });
        
        const { sessionId } = sessionResponse.body.data;
        
        // Send messages with different sentiments
        const messages = [
          'I am so happy!',
          'This is frustrating.',
          'I am confused about this.'
        ];
        
        for (const message of messages) {
          await request(app)
            .post('/api/chat/message')
            .send({ sessionId, message, userId });
        }
        
        sessions.push(sessionId);
      }
      
      // Get analytics
      const analyticsResponse = await request(app)
        .get(`/api/analytics/sentiment-trends/${userId}?days=1`);
      
      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.dailyTrends).toBeDefined();
      expect(analyticsResponse.body.data.overallEmotionDistribution).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid session ID', async () => {
      const response = await request(app)
        .post('/api/chat/message')
        .send({
          sessionId: 'invalid-session',
          message: 'Hello',
          userId: 'test-user'
        });
      
      expect(response.status).toBe(404);
    });

    test('should handle malformed sentiment analysis request', async () => {
      const response = await request(app)
        .post('/api/sentiment/analyze')
        .send({ text: '' });
      
      expect(response.status).toBe(400);
    });
  });
});
