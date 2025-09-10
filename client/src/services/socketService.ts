import { io, Socket } from 'socket.io-client';
import { store } from '../store';
import { 
  setConnectionStatus, 
  addMessage, 
  setUserTyping, 
  setEscalationData, 
  setSentimentData, 
  setError 
} from '../store/slices/chatSlice';
import { addNotification } from '../store/slices/uiSlice';
import { Message, SentimentAnalysis, EscalationData, UserTyping } from '../types';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect() {
    const serverUrl = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';
    
    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
    });

    this.setupEventListeners();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    store.dispatch(setConnectionStatus(false));
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('🔌 Connected to server');
      store.dispatch(setConnectionStatus(true));
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected from server:', reason);
      store.dispatch(setConnectionStatus(false));
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, don't reconnect
        return;
      }
      
      this.handleReconnect();
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Connection error:', error);
      store.dispatch(setError('Connection failed. Please check your internet connection.'));
      this.handleReconnect();
    });

    this.socket.on('session-joined', (data) => {
      console.log('👤 Joined session:', data.sessionId);
      store.dispatch(addNotification({
        type: 'success',
        message: 'Connected to chat session',
      }));
    });

    this.socket.on('message-received', (data) => {
      const { message, type, sentiment, escalationRequired } = data;
      
      // Add message to store
      store.dispatch(addMessage(message));
      
      // Update sentiment data if available
      if (sentiment) {
        store.dispatch(setSentimentData(sentiment));
      }
      
      // Handle escalation
      if (escalationRequired) {
        store.dispatch(addNotification({
          type: 'warning',
          message: 'This conversation may need human assistance',
        }));
      }
    });

    this.socket.on('user-typing', (data: UserTyping) => {
      store.dispatch(setUserTyping(data));
    });

    this.socket.on('escalation-required', (data: EscalationData) => {
      store.dispatch(setEscalationData(data));
      store.dispatch(addNotification({
        type: 'error',
        message: `Escalation required: ${data.reason}`,
      }));
    });

    this.socket.on('sentiment-analyzed', (data) => {
      store.dispatch(setSentimentData(data.sentiment));
    });

    this.socket.on('session-ended', (data) => {
      console.log('🔚 Session ended:', data.sessionId);
      store.dispatch(addNotification({
        type: 'info',
        message: 'Chat session ended',
      }));
    });

    this.socket.on('error', (data) => {
      console.error('🔌 Socket error:', data);
      store.dispatch(setError(data.message || 'An error occurred'));
      store.dispatch(addNotification({
        type: 'error',
        message: data.message || 'An error occurred',
      }));
    });
  }

  private handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('🔌 Max reconnection attempts reached');
      store.dispatch(setError('Unable to reconnect. Please refresh the page.'));
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`🔌 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      if (this.socket) {
        this.socket.connect();
      }
    }, delay);
  }

  // Public methods for emitting events
  joinSession(sessionId: string, userId: string) {
    if (this.socket) {
      this.socket.emit('join-session', { sessionId, userId });
    }
  }

  sendMessage(message: string, sessionId: string, userId: string) {
    if (this.socket) {
      this.socket.emit('send-message', { message, sessionId, userId });
    }
  }

  startTyping(sessionId: string) {
    if (this.socket) {
      this.socket.emit('typing-start', { sessionId });
    }
  }

  stopTyping(sessionId: string) {
    if (this.socket) {
      this.socket.emit('typing-stop', { sessionId });
    }
  }

  analyzeSentiment(text: string) {
    if (this.socket) {
      this.socket.emit('analyze-sentiment', { text });
    }
  }

  endSession(sessionId: string, userId: string) {
    if (this.socket) {
      this.socket.emit('end-session', { sessionId, userId });
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export default new SocketService();
