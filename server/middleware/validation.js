const { body, validationResult } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Sentiment analysis validation
const validateSentimentAnalysis = [
  body('text')
    .isString()
    .withMessage('Text must be a string')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Text must be between 1 and 1000 characters')
    .trim(),
  handleValidationErrors
];

// Batch sentiment analysis validation
const validateBatchSentimentAnalysis = [
  body('texts')
    .isArray({ min: 1, max: 10 })
    .withMessage('Texts must be an array with 1-10 items'),
  body('texts.*')
    .isString()
    .withMessage('Each text must be a string')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Each text must be between 1 and 1000 characters'),
  handleValidationErrors
];

// Chat session validation
const validateCreateSession = [
  body('userId')
    .isString()
    .withMessage('User ID must be a string')
    .isLength({ min: 1, max: 100 })
    .withMessage('User ID must be between 1 and 100 characters')
    .trim(),
  handleValidationErrors
];

// Send message validation
const validateSendMessage = [
  body('sessionId')
    .isString()
    .withMessage('Session ID must be a string')
    .isLength({ min: 1, max: 100 })
    .withMessage('Session ID must be between 1 and 100 characters')
    .trim(),
  body('message')
    .isString()
    .withMessage('Message must be a string')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be between 1 and 2000 characters')
    .trim(),
  body('userId')
    .isString()
    .withMessage('User ID must be a string')
    .isLength({ min: 1, max: 100 })
    .withMessage('User ID must be between 1 and 100 characters')
    .trim(),
  handleValidationErrors
];

// Analytics validation
const validateAnalyticsQuery = (req, res, next) => {
  const { days, timeframe } = req.query;
  
  if (days && (isNaN(days) || days < 1 || days > 365)) {
    return res.status(400).json({
      error: 'Days must be a number between 1 and 365'
    });
  }
  
  if (timeframe && !['day', 'week', 'month'].includes(timeframe)) {
    return res.status(400).json({
      error: 'Timeframe must be one of: day, week, month'
    });
  }
  
  next();
};

module.exports = {
  validateSentimentAnalysis,
  validateBatchSentimentAnalysis,
  validateCreateSession,
  validateSendMessage,
  validateAnalyticsQuery,
  handleValidationErrors
};
