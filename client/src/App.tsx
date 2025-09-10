import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box, AppBar, Toolbar, Typography, Container, Snackbar, Alert } from '@mui/material';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './hooks/redux';
import { setConnectionStatus } from './store/slices/chatSlice';
import { addNotification } from './store/slices/uiSlice';
import ChatInterface from './components/chat/ChatInterface';
import AnalyticsDashboard from './components/analytics/AnalyticsDashboard';
import Sidebar from './components/layout/Sidebar';
import socketService from './services/socketService';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedTab, notifications } = useAppSelector((state) => state.ui);
  const { currentSession } = useAppSelector((state) => state.chat);
  const [userId] = useState('demo-user-' + Date.now());

  useEffect(() => {
    // Initialize socket connection
    socketService.connect();

    // Handle connection status
    const handleConnectionChange = (isConnected: boolean) => {
      dispatch(setConnectionStatus(isConnected));
      if (isConnected) {
        dispatch(addNotification({
          type: 'success',
          message: 'Connected to chat service',
        }));
      } else {
        dispatch(addNotification({
          type: 'error',
          message: 'Disconnected from chat service',
        }));
      }
    };

    // Listen for connection changes
    const checkConnection = () => {
      handleConnectionChange(socketService.isConnected());
    };

    checkConnection();
    const interval = setInterval(checkConnection, 5000);

    return () => {
      clearInterval(interval);
      socketService.disconnect();
    };
  }, [dispatch]);

  const handleCloseNotification = (notificationId: string) => {
    // This would be handled by the notification component
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <CssBaseline />
      
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <AppBar position="static" elevation={1}>
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Emotion-Aware Chatbot
            </Typography>
            <Typography variant="body2" color="inherit">
              User: {userId}
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth={false} sx={{ flexGrow: 1, p: 0, height: 'calc(100vh - 64px)' }}>
          {selectedTab === 'chat' && currentSession && (
            <ChatInterface 
              sessionId={currentSession.sessionId} 
              userId={userId} 
            />
          )}
          
          {selectedTab === 'analytics' && (
            <AnalyticsDashboard />
          )}
          
          {selectedTab === 'settings' && (
            <Box sx={{ p: 3 }}>
              <Typography variant="h4" gutterBottom>
                Settings
              </Typography>
              <Typography color="text.secondary">
                Settings panel coming soon...
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* Notifications */}
      {notifications.map((notification) => (
        <Snackbar
          key={notification.id}
          open={!notification.read}
          autoHideDuration={6000}
          onClose={() => handleCloseNotification(notification.id)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert 
            onClose={() => handleCloseNotification(notification.id)}
            severity={notification.type}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <AppContent />
      </ThemeProvider>
    </Provider>
  );
};

export default App;