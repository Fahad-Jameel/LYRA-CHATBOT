import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Message, ChatSession, SentimentAnalysis, EscalationData, UserTyping } from '../../types';

interface ChatState {
  currentSession: ChatSession | null;
  messages: Message[];
  isConnected: boolean;
  isTyping: boolean;
  userTyping: UserTyping | null;
  escalationData: EscalationData | null;
  sentimentData: SentimentAnalysis | null;
  error: string | null;
}

const initialState: ChatState = {
  currentSession: null,
  messages: [],
  isConnected: false,
  isTyping: false,
  userTyping: null,
  escalationData: null,
  sentimentData: null,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentSession: (state, action: PayloadAction<ChatSession | null>) => {
      state.currentSession = action.payload;
      if (action.payload) {
        state.messages = action.payload.messages;
      } else {
        state.messages = [];
      }
    },
    
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    
    setMessages: (state, action: PayloadAction<Message[]>) => {
      state.messages = action.payload;
    },
    
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    
    setTyping: (state, action: PayloadAction<boolean>) => {
      state.isTyping = action.payload;
    },
    
    setUserTyping: (state, action: PayloadAction<UserTyping | null>) => {
      state.userTyping = action.payload;
    },
    
    setEscalationData: (state, action: PayloadAction<EscalationData | null>) => {
      state.escalationData = action.payload;
    },
    
    setSentimentData: (state, action: PayloadAction<SentimentAnalysis | null>) => {
      state.sentimentData = action.payload;
    },
    
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    clearError: (state) => {
      state.error = null;
    },
    
    resetChat: (state) => {
      state.currentSession = null;
      state.messages = [];
      state.isConnected = false;
      state.isTyping = false;
      state.userTyping = null;
      state.escalationData = null;
      state.sentimentData = null;
      state.error = null;
    },
  },
});

export const {
  setCurrentSession,
  addMessage,
  setMessages,
  setConnectionStatus,
  setTyping,
  setUserTyping,
  setEscalationData,
  setSentimentData,
  setError,
  clearError,
  resetChat,
} = chatSlice.actions;

export default chatSlice.reducer;
