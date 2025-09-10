const vader = require('vader-sentiment');
const natural = require('natural');
const compromise = require('compromise');
const { logger, logSentimentAnalysis } = require('./loggerService');

class SentimentService {
  constructor() {
    this.emotionKeywords = {
      happy: ['happy', 'joy', 'excited', 'thrilled', 'delighted', 'cheerful', 'pleased', 'glad', 'wonderful', 'amazing', 'fantastic', 'great', 'awesome', 'brilliant'],
      sad: ['sad', 'depressed', 'down', 'miserable', 'unhappy', 'gloomy', 'melancholy', 'sorrowful', 'heartbroken', 'devastated', 'disappointed', 'upset'],
      angry: ['angry', 'mad', 'furious', 'rage', 'irritated', 'annoyed', 'frustrated', 'livid', 'outraged', 'enraged', 'hostile', 'aggressive'],
      frustrated: ['frustrated', 'annoyed', 'irritated', 'bothered', 'exasperated', 'aggravated', 'fed up', 'sick of', 'tired of', 'disappointed'],
      confused: ['confused', 'lost', 'bewildered', 'perplexed', 'puzzled', 'unclear', 'uncertain', 'unsure', 'don\'t understand', 'don\'t know'],
      excited: ['excited', 'thrilled', 'pumped', 'enthusiastic', 'eager', 'anticipating', 'looking forward', 'can\'t wait', 'so excited'],
      worried: ['worried', 'anxious', 'concerned', 'nervous', 'stressed', 'troubled', 'uneasy', 'apprehensive', 'fearful', 'scared']
    };
  }

  /**
   * Analyze sentiment using Vader Sentiment Analysis
   */
  analyzeVaderSentiment(text) {
    const result = vader.SentimentIntensityAnalyzer.polarity_scores(text);
    
    return {
      positive: result.pos,
      negative: result.neg,
      neutral: result.neu,
      compound: result.compound
    };
  }

  /**
   * Analyze sentiment using Natural.js
   */
  analyzeNaturalSentiment(text) {
    const analyzer = new natural.SentimentAnalyzer('English', 
      natural.PorterStemmer, ['negation']);
    
    const tokens = natural.WordTokenizer().tokenize(text.toLowerCase());
    const score = analyzer.getSentiment(tokens);
    
    // Normalize score to 0-1 range
    const normalizedScore = (score + 1) / 2;
    
    return {
      score: normalizedScore,
      sentiment: normalizedScore > 0.6 ? 'positive' : 
                normalizedScore < 0.4 ? 'negative' : 'neutral'
    };
  }

  /**
   * Detect emotions using keyword matching and NLP
   */
  detectEmotions(text) {
    const lowerText = text.toLowerCase();
    const emotions = {};
    
    // Check for emotion keywords
    Object.keys(this.emotionKeywords).forEach(emotion => {
      const keywords = this.emotionKeywords[emotion];
      const matches = keywords.filter(keyword => 
        lowerText.includes(keyword.toLowerCase())
      );
      emotions[emotion] = matches.length;
    });

    // Use compromise.js for more sophisticated emotion detection
    const doc = compromise(text);
    const sentiment = doc.sentiment();
    
    // Analyze emotional intensity
    const intensityWords = ['very', 'extremely', 'really', 'so', 'quite', 'totally', 'completely'];
    const hasIntensity = intensityWords.some(word => lowerText.includes(word));
    
    return {
      emotions,
      sentiment: sentiment,
      intensity: hasIntensity ? 'high' : 'normal'
    };
  }

  /**
   * Comprehensive sentiment analysis combining multiple methods
   */
  async analyzeSentiment(text) {
    try {
      // Run all analyses in parallel
      const [vaderResult, naturalResult, emotionResult] = await Promise.all([
        Promise.resolve(this.analyzeVaderSentiment(text)),
        Promise.resolve(this.analyzeNaturalSentiment(text)),
        Promise.resolve(this.detectEmotions(text))
      ]);

      // Determine dominant emotion
      const emotionScores = emotionResult.emotions;
      const dominantEmotion = Object.keys(emotionScores).reduce((a, b) => 
        emotionScores[a] > emotionScores[b] ? a : b
      );

      // Calculate confidence based on agreement between methods
      const vaderConfidence = Math.abs(vaderResult.compound);
      const naturalConfidence = Math.abs(naturalResult.score - 0.5) * 2;
      const emotionConfidence = emotionScores[dominantEmotion] > 0 ? 0.8 : 0.3;
      
      const overallConfidence = (vaderConfidence + naturalConfidence + emotionConfidence) / 3;

      // Determine final emotion
      let finalEmotion = 'neutral';
      if (vaderResult.compound > 0.1 && naturalResult.score > 0.6) {
        finalEmotion = emotionScores.excited > 0 ? 'excited' : 'happy';
      } else if (vaderResult.compound < -0.1 && naturalResult.score < 0.4) {
        if (emotionScores.angry > 0) finalEmotion = 'angry';
        else if (emotionScores.frustrated > 0) finalEmotion = 'frustrated';
        else if (emotionScores.sad > 0) finalEmotion = 'sad';
        else if (emotionScores.worried > 0) finalEmotion = 'worried';
      } else if (emotionScores.confused > 0) {
        finalEmotion = 'confused';
      }

      const result = {
        emotion: finalEmotion,
        confidence: Math.min(overallConfidence, 1),
        scores: {
          positive: vaderResult.positive,
          negative: vaderResult.negative,
          neutral: vaderResult.neu,
          compound: vaderResult.compound
        },
        details: {
          vader: vaderResult,
          natural: naturalResult,
          emotions: emotionResult,
          intensity: emotionResult.intensity
        }
      };

      // Log sentiment analysis
      logger.debug('Sentiment analysis completed', {
        text: text.substring(0, 100),
        result: result
      });

      return result;
    } catch (error) {
      logger.error('Sentiment analysis error', {
        error: error.message,
        stack: error.stack,
        text: text.substring(0, 100)
      });
      
      return {
        emotion: 'neutral',
        confidence: 0.1,
        scores: { positive: 0, negative: 0, neutral: 1, compound: 0 },
        details: { error: error.message }
      };
    }
  }

  /**
   * Determine appropriate response tone based on sentiment
   */
  getResponseTone(sentimentResult) {
    const { emotion, confidence, scores } = sentimentResult;
    
    if (confidence < 0.3) {
      return 'professional';
    }

    switch (emotion) {
      case 'happy':
      case 'excited':
        return 'cheerful';
      case 'sad':
      case 'worried':
        return 'empathetic';
      case 'angry':
      case 'frustrated':
        return 'supportive';
      case 'confused':
        return 'supportive';
      default:
        return 'professional';
    }
  }

  /**
   * Check if escalation is needed based on sentiment
   */
  needsEscalation(sentimentResult, messageHistory = []) {
    const { emotion, confidence, scores } = sentimentResult;
    
    // High negative sentiment with high confidence
    if (scores.negative > 0.7 && confidence > 0.6) {
      return {
        required: true,
        reason: 'high_frustration',
        priority: 'high'
      };
    }

    // Check for concerning keywords
    const concerningKeywords = ['suicide', 'kill myself', 'end it all', 'not worth living'];
    const hasConcerningContent = concerningKeywords.some(keyword => 
      messageHistory.some(msg => 
        msg.content.toLowerCase().includes(keyword)
      )
    );

    if (hasConcerningContent) {
      return {
        required: true,
        reason: 'suicidal_ideation',
        priority: 'urgent'
      };
    }

    // Persistent negative sentiment
    const recentMessages = messageHistory.slice(-5);
    const negativeCount = recentMessages.filter(msg => 
      msg.sentiment && msg.sentiment.scores.negative > 0.6
    ).length;

    if (negativeCount >= 3) {
      return {
        required: true,
        reason: 'persistent_negative',
        priority: 'medium'
      };
    }

    return { required: false };
  }
}

module.exports = new SentimentService();
