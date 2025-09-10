import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  Person as PersonIcon,
  SmartToy as BotIcon,
  Mood as MoodIcon,
  Psychology as PsychologyIcon,
} from '@mui/icons-material';
import { Message } from '../../types';
import { format } from 'date-fns';

interface MessageListProps {
  messages: Message[];
}

const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const getEmotionColor = (emotion: string) => {
    const colors: Record<string, string> = {
      happy: '#4caf50',
      excited: '#8bc34a',
      sad: '#2196f3',
      angry: '#f44336',
      frustrated: '#ff9800',
      confused: '#9c27b0',
      worried: '#ff5722',
      neutral: '#757575',
    };
    return colors[emotion] || colors.neutral;
  };

  const getEmotionIcon = (emotion: string) => {
    const icons: Record<string, string> = {
      happy: '😊',
      excited: '🤩',
      sad: '😢',
      angry: '😠',
      frustrated: '😤',
      confused: '😕',
      worried: '😟',
      neutral: '😐',
    };
    return icons[emotion] || icons.neutral;
  };

  const formatTime = (timestamp: Date) => {
    return format(new Date(timestamp), 'HH:mm');
  };

  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 1 }}>
      {messages.map((message, index) => (
        <Fade in key={index} timeout={300}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-start',
                gap: 1,
                maxWidth: '80%',
              }}
            >
              {/* Avatar */}
              <Avatar
                sx={{
                  bgcolor: message.sender === 'user' ? 'primary.main' : 'secondary.main',
                  width: 32,
                  height: 32,
                }}
              >
                {message.sender === 'user' ? <PersonIcon /> : <BotIcon />}
              </Avatar>

              {/* Message Content */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    bgcolor: message.sender === 'user' ? 'primary.light' : 'grey.100',
                    color: message.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                    borderRadius: 2,
                    position: 'relative',
                  }}
                >
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {message.content}
                  </Typography>
                </Paper>

                {/* Message Metadata */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                    flexDirection: message.sender === 'user' ? 'row-reverse' : 'row',
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {formatTime(message.timestamp)}
                  </Typography>

                  {/* Sentiment Indicator for User Messages */}
                  {message.sender === 'user' && message.sentiment && (
                    <Tooltip
                      title={`Emotion: ${message.sentiment.emotion} (${Math.round(message.sentiment.confidence * 100)}% confidence)`}
                    >
                      <Chip
                        icon={<MoodIcon />}
                        label={getEmotionIcon(message.sentiment.emotion)}
                        size="small"
                        sx={{
                          bgcolor: getEmotionColor(message.sentiment.emotion),
                          color: 'white',
                          fontSize: '0.75rem',
                        }}
                      />
                    </Tooltip>
                  )}

                  {/* Response Tone for Bot Messages */}
                  {message.sender === 'bot' && message.responseTone && (
                    <Tooltip title={`Response tone: ${message.responseTone}`}>
                      <Chip
                        icon={<PsychologyIcon />}
                        label={message.responseTone}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }}
                      />
                    </Tooltip>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
        </Fade>
      ))}
    </Box>
  );
};

export default MessageList;
