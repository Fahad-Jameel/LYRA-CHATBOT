# Emotion-Aware Chatbot (Sentiment Analysis)

An AI-powered Emotion-Aware Chatbot that not only answers user queries but also detects emotions such as happiness, sadness, frustration, or confusion through sentiment analysis. The chatbot then adapts its tone of response accordingly - empathetic, supportive, or cheerful - making conversations feel more natural and human-like.

## 🚀 Features

- **Real-time Emotion Detection**: Uses BERT + Vader Sentiment Analysis to detect user emotions
- **AI-Powered Responses**: Google Gemini integration for natural language understanding
- **Emotion-Aware Responses**: Adapts tone based on detected emotions
- **Real-time Communication**: WebSocket support for live chat interactions
- **Analytics Dashboard**: Comprehensive sentiment trends and emotion insights
- **Modern UI**: React + Material-UI with TypeScript support
- **Scalable Backend**: Node.js + Express.js with MongoDB

## 🛠️ Technologies Used

### Backend
- **Node.js + Express.js** - API server and chatbot logic
- **MongoDB** - Database for chat histories and sentiment data
- **Socket.IO** - Real-time communication
- **Google Gemini API** - Natural language understanding
- **Vader Sentiment Analysis** - Emotion detection
- **Natural.js** - Additional NLP processing

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Material-UI** - Modern UI components
- **Redux Toolkit Query** - State management and API calls
- **Socket.IO Client** - Real-time communication
- **Recharts** - Data visualization

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Google Gemini API key

### Backend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/emotion-chatbot
   GEMINI_API_KEY=your_gemini_api_key_here
   JWT_SECRET=your_jwt_secret_here
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

3. **Start the server**:
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   Create a `.env` file in the `client` directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

4. **Start the development server**:
   ```bash
   npm start
   ```

### Full Stack Development

To run both frontend and backend simultaneously:

```bash
npm run dev
```

## 🎯 Use Cases

### Customer Support
- Detects user frustration and responds empathetically
- Escalates to human agents when needed
- Tracks sentiment trends for service improvement

### Therapy & Wellness
- Provides supportive, caring responses
- Monitors emotional well-being over time
- Identifies when professional help may be needed

### HR Assistants
- Recognizes stress or dissatisfaction in employee messages
- Adapts communication style to employee needs
- Tracks workplace sentiment trends

### E-commerce
- Engages shoppers by adjusting tone to match emotional state
- Provides personalized customer service
- Analyzes customer satisfaction patterns

## 📊 API Endpoints

### Sentiment Analysis
- `POST /api/sentiment/analyze` - Analyze text sentiment
- `POST /api/sentiment/batch` - Batch sentiment analysis
- `GET /api/sentiment/emotions` - Get available emotions
- `POST /api/sentiment/emotion-keywords` - Get emotion keywords

### Chat Management
- `POST /api/chat/session` - Create new chat session
- `POST /api/chat/message` - Send message and get response
- `GET /api/chat/session/:sessionId` - Get session details
- `GET /api/chat/sessions/:userId` - Get user sessions
- `PUT /api/chat/session/:sessionId/end` - End chat session

### Analytics
- `GET /api/analytics/sentiment-trends/:userId` - Get sentiment trends
- `GET /api/analytics/emotion-insights/:userId` - Get emotion insights
- `GET /api/analytics/response-effectiveness/:userId` - Get response effectiveness
- `POST /api/analytics/update-daily` - Update daily analytics

## 🔧 Configuration

### Google Gemini API Setup
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add the key to your `.env` file

### MongoDB Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Update the `MONGODB_URI` in your `.env` file
3. The application will create the necessary collections automatically

## 🚀 Deployment

### Backend Deployment
1. Set up a MongoDB instance (local or cloud)
2. Configure environment variables
3. Deploy to your preferred platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy the build folder to your hosting service
3. Update API URLs for production

## 📈 Monitoring & Analytics

The application includes comprehensive analytics:
- **Sentiment Trends**: Track emotional patterns over time
- **Emotion Distribution**: Visualize emotion frequency
- **Response Effectiveness**: Measure AI response quality
- **Escalation Tracking**: Monitor when human intervention is needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Future Enhancements

- [ ] Multi-language support
- [ ] Voice emotion detection
- [ ] Advanced machine learning models
- [ ] Mobile app development
- [ ] Integration with popular chat platforms
- [ ] Advanced analytics and reporting
- [ ] User authentication and profiles
- [ ] Custom emotion training

---

**Built with ❤️ for better human-AI interactions**
