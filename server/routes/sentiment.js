const express = require('express');
const router = express.Router();
const sentimentService = require('../services/sentimentService');
const { validateSentimentAnalysis, validateBatchSentimentAnalysis } = require('../middleware/validation');

/**
 * POST /api/sentiment/analyze
 * Analyze sentiment of a given text
 */
router.post('/analyze', validateSentimentAnalysis, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ 
        error: 'Text is required and must be a string' 
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({ 
        error: 'Text must be 1000 characters or less' 
      });
    }

    const sentimentResult = await sentimentService.analyzeSentiment(text);
    
    res.json({
      success: true,
      data: sentimentResult
    });
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze sentiment',
      message: error.message 
    });
  }
});

/**
 * POST /api/sentiment/batch
 * Analyze sentiment of multiple texts
 */
router.post('/batch', validateBatchSentimentAnalysis, async (req, res) => {
  try {
    const { texts } = req.body;
    
    if (!Array.isArray(texts) || texts.length === 0) {
      return res.status(400).json({ 
        error: 'Texts array is required and must not be empty' 
      });
    }

    if (texts.length > 10) {
      return res.status(400).json({ 
        error: 'Maximum 10 texts allowed per batch' 
      });
    }

    const results = await Promise.all(
      texts.map(async (text, index) => {
        try {
          const sentiment = await sentimentService.analyzeSentiment(text);
          return { index, text, sentiment };
        } catch (error) {
          return { 
            index, 
            text, 
            error: error.message 
          };
        }
      })
    );
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Batch sentiment analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze sentiments',
      message: error.message 
    });
  }
});

/**
 * POST /api/sentiment/emotion-keywords
 * Get emotion keywords for a given emotion
 */
router.post('/emotion-keywords', (req, res) => {
  try {
    const { emotion } = req.body;
    
    if (!emotion) {
      return res.status(400).json({ 
        error: 'Emotion is required' 
      });
    }

    const keywords = sentimentService.emotionKeywords[emotion];
    
    if (!keywords) {
      return res.status(400).json({ 
        error: 'Invalid emotion. Available emotions: ' + 
               Object.keys(sentimentService.emotionKeywords).join(', ')
      });
    }

    res.json({
      success: true,
      data: {
        emotion,
        keywords
      }
    });
  } catch (error) {
    console.error('Emotion keywords error:', error);
    res.status(500).json({ 
      error: 'Failed to get emotion keywords',
      message: error.message 
    });
  }
});

/**
 * GET /api/sentiment/emotions
 * Get all available emotions
 */
router.get('/emotions', (req, res) => {
  try {
    const emotions = Object.keys(sentimentService.emotionKeywords);
    
    res.json({
      success: true,
      data: {
        emotions,
        count: emotions.length
      }
    });
  } catch (error) {
    console.error('Get emotions error:', error);
    res.status(500).json({ 
      error: 'Failed to get emotions',
      message: error.message 
    });
  }
});

module.exports = router;
