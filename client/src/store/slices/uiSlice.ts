import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  selectedTab: 'chat' | 'analytics' | 'settings';
  isFullscreen: boolean;
  showEmotionIndicator: boolean;
  showTypingIndicator: boolean;
  notifications: Notification[];
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  read: boolean;
}

const initialState: UiState = {
  sidebarOpen: true,
  theme: 'light',
  selectedTab: 'chat',
  isFullscreen: false,
  showEmotionIndicator: true,
  showTypingIndicator: true,
  notifications: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
    
    setSelectedTab: (state, action: PayloadAction<'chat' | 'analytics' | 'settings'>) => {
      state.selectedTab = action.payload;
    },
    
    toggleFullscreen: (state) => {
      state.isFullscreen = !state.isFullscreen;
    },
    
    setFullscreen: (state, action: PayloadAction<boolean>) => {
      state.isFullscreen = action.payload;
    },
    
    toggleEmotionIndicator: (state) => {
      state.showEmotionIndicator = !state.showEmotionIndicator;
    },
    
    setEmotionIndicator: (state, action: PayloadAction<boolean>) => {
      state.showEmotionIndicator = action.payload;
    },
    
    toggleTypingIndicator: (state) => {
      state.showTypingIndicator = !state.showTypingIndicator;
    },
    
    setTypingIndicator: (state, action: PayloadAction<boolean>) => {
      state.showTypingIndicator = action.payload;
    },
    
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date(),
        read: false,
      };
      state.notifications.push(notification);
    },
    
    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    
    clearAllNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  setTheme,
  setSelectedTab,
  toggleFullscreen,
  setFullscreen,
  toggleEmotionIndicator,
  setEmotionIndicator,
  toggleTypingIndicator,
  setTypingIndicator,
  addNotification,
  markNotificationAsRead,
  removeNotification,
  clearAllNotifications,
} = uiSlice.actions;

export default uiSlice.reducer;
