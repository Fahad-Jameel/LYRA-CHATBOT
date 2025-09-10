const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'emotion-chatbot' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Write all logs to combined.log
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Add request logging
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  });
  
  next();
};

// Add error logging
const errorLogger = (err, req, res, next) => {
  logger.error('Unhandled Error', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip
  });
  
  next(err);
};

// Add sentiment analysis logging
const logSentimentAnalysis = (text, result, userId) => {
  logger.info('Sentiment Analysis', {
    userId,
    text: text.substring(0, 100), // Log first 100 chars only
    emotion: result.emotion,
    confidence: result.confidence,
    scores: result.scores
  });
};

// Add chat message logging
const logChatMessage = (message, sessionId, userId, sentiment) => {
  logger.info('Chat Message', {
    sessionId,
    userId,
    messageType: message.sender,
    messageLength: message.content.length,
    sentiment: sentiment ? {
      emotion: sentiment.emotion,
      confidence: sentiment.confidence
    } : null,
    timestamp: message.timestamp
  });
};

// Add escalation logging
const logEscalation = (sessionId, userId, reason, priority) => {
  logger.warn('Escalation Required', {
    sessionId,
    userId,
    reason,
    priority,
    timestamp: new Date()
  });
};

// Add analytics logging
const logAnalytics = (userId, action, data) => {
  logger.info('Analytics Event', {
    userId,
    action,
    data,
    timestamp: new Date()
  });
};

module.exports = {
  logger,
  requestLogger,
  errorLogger,
  logSentimentAnalysis,
  logChatMessage,
  logEscalation,
  logAnalytics
};
