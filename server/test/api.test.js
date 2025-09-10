const request = require('supertest');
const app = require('../index');

describe('API Endpoints', () => {
  describe('Health Check', () => {
    test('GET /api/health should return 200', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
    });
  });

  describe('Sentiment Analysis', () => {
    test('POST /api/sentiment/analyze should analyze text', async () => {
      const response = await request(app)
        .post('/api/sentiment/analyze')
        .send({ text: 'I am so happy today!' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('emotion');
      expect(response.body.data).toHaveProperty('confidence');
    });

    test('POST /api/sentiment/analyze should reject empty text', async () => {
      const response = await request(app)
        .post('/api/sentiment/analyze')
        .send({ text: '' });
      
      expect(response.status).toBe(400);
    });

    test('GET /api/sentiment/emotions should return emotions list', async () => {
      const response = await request(app).get('/api/sentiment/emotions');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('emotions');
      expect(Array.isArray(response.body.data.emotions)).toBe(true);
    });
  });

  describe('Chat Management', () => {
    test('POST /api/chat/session should create new session', async () => {
      const response = await request(app)
        .post('/api/chat/session')
        .send({ userId: 'test-user-123' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('sessionId');
      expect(response.body.data).toHaveProperty('userId');
    });

    test('POST /api/chat/session should reject missing userId', async () => {
      const response = await request(app)
        .post('/api/chat/session')
        .send({});
      
      expect(response.status).toBe(400);
    });
  });

  describe('Error Handling', () => {
    test('GET /api/nonexistent should return 404', async () => {
      const response = await request(app).get('/api/nonexistent');
      expect(response.status).toBe(404);
    });
  });
});
