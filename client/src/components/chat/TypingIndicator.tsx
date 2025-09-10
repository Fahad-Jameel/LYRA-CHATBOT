import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Fade,
  CircularProgress,
} from '@mui/material';
import {
  SmartToy as BotIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const TypingIndicator: React.FC = () => {
  const { isTyping, userTyping } = useSelector((state: RootState) => state.chat);

  if (!isTyping && !userTyping?.isTyping) return null;

  return (
    <Fade in={isTyping || userTyping?.isTyping}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-start',
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1,
          }}
        >
          <Avatar
            sx={{
              bgcolor: userTyping?.isTyping ? 'primary.main' : 'secondary.main',
              width: 32,
              height: 32,
            }}
          >
            {userTyping?.isTyping ? <PersonIcon /> : <BotIcon />}
          </Avatar>

          <Paper
            elevation={1}
            sx={{
              p: 2,
              bgcolor: 'grey.100',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <CircularProgress size={16} />
            <Typography variant="body2" color="text.secondary">
              {userTyping?.isTyping ? 'User is typing...' : 'AI is thinking...'}
            </Typography>
          </Paper>
        </Box>
      </Box>
    </Fade>
  );
};

export default TypingIndicator;
