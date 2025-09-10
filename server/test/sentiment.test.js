const sentimentService = require('../services/sentimentService');

describe('Sentiment Analysis Service', () => {
  test('should analyze positive sentiment', async () => {
    const result = await sentimentService.analyzeSentiment('I am so happy today!');
    expect(result.emotion).toBe('happy');
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  test('should analyze negative sentiment', async () => {
    const result = await sentimentService.analyzeSentiment('I am really frustrated with this issue.');
    expect(['angry', 'frustrated']).toContain(result.emotion);
    expect(result.confidence).toBeGreaterThan(0.3);
  });

  test('should detect neutral sentiment', async () => {
    const result = await sentimentService.analyzeSentiment('The weather is okay today.');
    expect(result.emotion).toBe('neutral');
  });

  test('should determine appropriate response tone', () => {
    const happySentiment = { emotion: 'happy', confidence: 0.8 };
    const sadSentiment = { emotion: 'sad', confidence: 0.7 };
    const angrySentiment = { emotion: 'angry', confidence: 0.6 };

    expect(sentimentService.getResponseTone(happySentiment)).toBe('cheerful');
    expect(sentimentService.getResponseTone(sadSentiment)).toBe('empathetic');
    expect(sentimentService.getResponseTone(angrySentiment)).toBe('supportive');
  });

  test('should detect escalation needs', () => {
    const highNegativeSentiment = {
      emotion: 'angry',
      confidence: 0.8,
      scores: { negative: 0.8, positive: 0.1, neutral: 0.1, compound: -0.7 }
    };

    const escalation = sentimentService.needsEscalation(highNegativeSentiment);
    expect(escalation.required).toBe(true);
    expect(escalation.reason).toBe('high_frustration');
  });
});
