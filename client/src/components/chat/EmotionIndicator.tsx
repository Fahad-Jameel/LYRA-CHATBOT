import React from 'react';
import {
  Box,
  Chip,
  Tooltip,
  LinearProgress,
  Typography,
} from '@mui/material';
import {
  Mood as MoodIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';
import { SentimentAnalysis } from '../../types';

interface EmotionIndicatorProps {
  sentiment: SentimentAnalysis;
}

const EmotionIndicator: React.FC<EmotionIndicatorProps> = ({ sentiment }) => {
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

  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 0.8) return 'Very High';
    if (confidence >= 0.6) return 'High';
    if (confidence >= 0.4) return 'Medium';
    return 'Low';
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'success';
    if (confidence >= 0.6) return 'info';
    if (confidence >= 0.4) return 'warning';
    return 'error';
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Tooltip
        title={
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Current Emotion Analysis
            </Typography>
            <Typography variant="body2">
              Emotion: {sentiment.emotion}
            </Typography>
            <Typography variant="body2">
              Confidence: {Math.round(sentiment.confidence * 100)}%
            </Typography>
            <Typography variant="body2">
              Level: {getConfidenceLevel(sentiment.confidence)}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <Typography variant="caption" display="block">
                Sentiment Scores:
              </Typography>
              <Typography variant="caption" display="block">
                Positive: {Math.round(sentiment.scores.positive * 100)}%
              </Typography>
              <Typography variant="caption" display="block">
                Negative: {Math.round(sentiment.scores.negative * 100)}%
              </Typography>
              <Typography variant="caption" display="block">
                Neutral: {Math.round(sentiment.scores.neutral * 100)}%
              </Typography>
            </Box>
          </Box>
        }
        arrow
      >
        <Chip
          icon={<MoodIcon />}
          label={`${getEmotionIcon(sentiment.emotion)} ${sentiment.emotion}`}
          size="small"
          sx={{
            bgcolor: getEmotionColor(sentiment.emotion),
            color: 'white',
            fontWeight: 'bold',
          }}
        />
      </Tooltip>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          {Math.round(sentiment.confidence * 100)}%
        </Typography>
        <Box sx={{ width: 40 }}>
          <LinearProgress
            variant="determinate"
            value={sentiment.confidence * 100}
            color={getConfidenceColor(sentiment.confidence) as any}
            sx={{ height: 4, borderRadius: 2 }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default EmotionIndicator;
