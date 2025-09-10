# Emotion-Aware Chatbot - Client

This is the React frontend application for the Emotion-Aware Chatbot with Sentiment Analysis.

## Features

- Real-time chat interface with emotion detection
- Sentiment analysis visualization
- Analytics dashboard with emotion trends
- Responsive design with Material-UI components
- Redux state management
- WebSocket integration for real-time communication

## Tech Stack

- **React 19** - Frontend framework
- **TypeScript** - Type safety
- **Material-UI** - UI components
- **Redux Toolkit** - State management
- **Socket.io Client** - Real-time communication
- **Recharts** - Data visualization
- **Axios** - HTTP client

## Getting Started

### Prerequisites

- Node.js (>= 16.0.0)
- npm (>= 8.0.0)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp env.example .env
```

3. Configure your environment variables in `.env`:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### Development

Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files.

### Testing

Run the test suite:
```bash
npm test
```

## Project Structure

```
src/
├── components/          # React components
│   ├── analytics/      # Analytics dashboard components
│   ├── chat/          # Chat interface components
│   └── layout/        # Layout components
├── hooks/             # Custom React hooks
├── services/          # API and WebSocket services
├── store/             # Redux store and slices
├── types/             # TypeScript type definitions
└── App.tsx            # Main application component
```

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:5000` |
| `REACT_APP_SOCKET_URL` | WebSocket server URL | `http://localhost:5000` |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see the main project README for details.