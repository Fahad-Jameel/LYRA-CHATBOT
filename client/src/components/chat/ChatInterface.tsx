import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  CircularProgress,
  Chip,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  Send as SendIcon,
  Mood as MoodIcon,
  Psychology as PsychologyIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setTyping, addMessage } from '../../store/slices/chatSlice';
import { useSendMessageMutation } from '../../services/api';
import MessageList from './MessageList';
import EmotionIndicator from './EmotionIndicator';
import TypingIndicator from './TypingIndicator';
import socketService from '../../services/socketService';

interface ChatInterfaceProps {
  sessionId: string;
  userId: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ sessionId, userId }) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const dispatch = useDispatch();
  const { messages, isConnected, sentimentData, escalationData } = useSelector(
    (state: RootState) => state.chat
  );
  
  const [sendMessage] = useSendMessageMutation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Join session when component mounts
    socketService.joinSession(sessionId, userId);
    
    return () => {
      // Cleanup on unmount
      socketService.endSession(sessionId, userId);
    };
  }, [sessionId, userId]);

  const handleSendMessage = async () => {
    if (!message.trim() || isSending || !isConnected) return;

    const userMessage = message.trim();
    setMessage('');
    setIsSending(true);

    try {
      // Send via API
      const result = await sendMessage({
        sessionId,
        message: userMessage,
        userId,
      }).unwrap();

      // Add messages to store
      dispatch(addMessage(result.data.userMessage));
      dispatch(addMessage(result.data.botResponse));

      // Also send via socket for real-time updates
      socketService.sendMessage(userMessage, sessionId, userId);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleTyping = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setMessage(value);
    
    // Handle typing indicators
    if (value.length > 0) {
      dispatch(setTyping(true));
      socketService.startTyping(sessionId);
    } else {
      dispatch(setTyping(false));
      socketService.stopTyping(sessionId);
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header with emotion indicator */}
      <Paper 
        elevation={1} 
        sx={{ 
          p: 2, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <PsychologyIcon color="primary" />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Emotion-Aware Chatbot
        </Typography>
        
        {sentimentData && (
          <EmotionIndicator sentiment={sentimentData} />
        )}
        
        <Chip
          label={isConnected ? 'Connected' : 'Disconnected'}
          color={isConnected ? 'success' : 'error'}
          size="small"
        />
      </Paper>

      {/* Escalation Alert */}
      {escalationData && (
        <Alert 
          severity="warning" 
          icon={<WarningIcon />}
          sx={{ m: 1 }}
        >
          This conversation may need human assistance: {escalationData.reason}
        </Alert>
      )}

      {/* Messages */}
      <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
        <MessageList messages={messages} />
        <TypingIndicator />
        <div ref={messagesEndRef} />
      </Box>

      {/* Message Input */}
      <Paper 
        elevation={2} 
        sx={{ 
          p: 2, 
          borderTop: 1, 
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={4}
          value={message}
          onChange={handleTyping}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here..."
          disabled={!isConnected || isSending}
          variant="outlined"
          size="small"
        />
        
        <Tooltip title="Send message">
          <span>
            <IconButton
              onClick={handleSendMessage}
              disabled={!message.trim() || isSending || !isConnected}
              color="primary"
            >
              {isSending ? (
                <CircularProgress size={24} />
              ) : (
                <SendIcon />
              )}
            </IconButton>
          </span>
        </Tooltip>
      </Paper>
    </Box>
  );
};

export default ChatInterface;
