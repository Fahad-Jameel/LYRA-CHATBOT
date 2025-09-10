# Emotion-Aware Chatbot - Server

This is the Node.js backend server for the Emotion-Aware Chatbot with Sentiment Analysis.

## Features

- RESTful API for chat and analytics
- Real-time WebSocket communication
- Sentiment analysis using multiple NLP libraries
- Google Gemini AI integration
- MongoDB database integration
- Comprehensive logging and monitoring
- Rate limiting and security middleware

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time communication
- **MongoDB** - Database
- **Mongoose** - ODM
- **Google Gemini AI** - AI chat responses
- **VADER Sentiment** - Sentiment analysis
- **Natural** - NLP processing
- **Winston** - Logging
- **Jest** - Testing

## Getting Started

### Prerequisites

- Node.js (>= 16.0.0)
- npm (>= 8.0.0)
- MongoDB (local or cloud instance)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp ../env.example .env
```

3. Configure your environment variables in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/emotion-chatbot
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

### Development

Start the development server:
```bash
npm run dev
```

The server will start at `http://localhost:5000`.

### Production

Start the production server:
```bash
npm start
```

### Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

## Project Structure

```
server/
├── config/            # Database configuration
├── middleware/        # Express middleware
├── models/           # MongoDB models
├── routes/           # API routes
├── scripts/          # Utility scripts
├── services/         # Business logic services
├── test/             # Test files
└── index.js          # Main server file
```

## API Endpoints

### Chat
- `POST /api/chat/send` - Send a message
- `GET /api/chat/sessions` - Get chat sessions
- `GET /api/chat/sessions/:id` - Get specific session

### Sentiment Analysis
- `POST /api/sentiment/analyze` - Analyze text sentiment
- `GET /api/sentiment/emotions` - Get emotion categories

### Analytics
- `GET /api/analytics/overview` - Get analytics overview
- `GET /api/analytics/trends` - Get sentiment trends
- `GET /api/analytics/emotions` - Get emotion distribution

## WebSocket Events

### Client to Server
- `join_session` - Join a chat session
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

### Server to Client
- `message_received` - New message received
- `sentiment_analyzed` - Sentiment analysis result
- `user_typing` - User typing indicator
- `error` - Error message

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | `5000` |
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `GEMINI_API_KEY` | Google Gemini API key | Yes | - |
| `NODE_ENV` | Environment | No | `development` |
| `CORS_ORIGIN` | CORS allowed origins | No | `*` |
| `RATE_LIMIT_WINDOW` | Rate limit window (ms) | No | `900000` |
| `RATE_LIMIT_MAX` | Max requests per window | No | `100` |

## Database Models

### ChatSession
- `sessionId` - Unique session identifier
- `messages` - Array of messages
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### SentimentAnalytics
- `sessionId` - Associated session ID
- `sentiment` - Sentiment analysis data
- `emotion` - Detected emotion
- `confidence` - Analysis confidence score
- `timestamp` - Analysis timestamp

## Security Features

- CORS protection
- Rate limiting
- Helmet.js security headers
- Input validation
- Error handling

## Logging

The server uses Winston for structured logging:
- `combined.log` - All logs
- `error.log` - Error logs only

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see the main project README for details.
