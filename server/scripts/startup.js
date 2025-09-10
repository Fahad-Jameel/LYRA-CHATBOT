#!/usr/bin/env node

const mongoose = require('mongoose');
const { logger } = require('../services/loggerService');

/**
 * Startup script to initialize the application
 */
async function startup() {
  try {
    logger.info('Starting Emotion-Aware Chatbot Backend...');
    
    // Check environment variables
    const requiredEnvVars = ['MONGODB_URI'];
    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      logger.error('Missing required environment variables', {
        missing: missingVars
      });
      process.exit(1);
    }
    
    // Check optional environment variables
    if (!process.env.GEMINI_API_KEY) {
      logger.warn('GEMINI_API_KEY not set - AI responses will use fallback mode');
    }
    
    // Test MongoDB connection
    logger.info('Testing MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    logger.info('MongoDB connection successful');
    
    // Create indexes if they don't exist
    logger.info('Creating database indexes...');
    const ChatSession = require('../models/ChatSession');
    const SentimentAnalytics = require('../models/SentimentAnalytics');
    
    await ChatSession.createIndexes();
    await SentimentAnalytics.createIndexes();
    logger.info('Database indexes created successfully');
    
    // Disconnect from MongoDB (the main app will reconnect)
    await mongoose.disconnect();
    
    logger.info('Startup completed successfully');
    process.exit(0);
    
  } catch (error) {
    logger.error('Startup failed', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
}

// Run startup if this script is executed directly
if (require.main === module) {
  startup();
}

module.exports = startup;
