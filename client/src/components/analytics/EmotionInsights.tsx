import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
  Warning as WarningIcon,
  Psychology as PsychologyIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';

interface EmotionInsightsProps {
  data?: {
    emotionAnalysis: {
      dominantEmotion: string;
      emotionalVolatility: number;
      supportNeeded: boolean;
      emotionTransitions: Array<{
        from: string;
        to: string;
        timestamp: string;
      }>;
      peakEmotions: Array<{
        emotion: string;
        confidence: number;
        timestamp: string;
      }>;
      escalationTriggers: Array<{
        reason: string;
        count: number;
      }>;
    };
    emotionDistribution: Record<string, number>;
    timeframe: string;
    totalSessions: number;
  };
}

const EmotionInsights: React.FC<EmotionInsightsProps> = ({ data }) => {
  if (!data) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No data available</Typography>
      </Box>
    );
  }

  const { emotionAnalysis, emotionDistribution, totalSessions } = data;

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

  const getVolatilityLevel = (volatility: number) => {
    if (volatility >= 0.7) return { level: 'High', color: 'error' as const };
    if (volatility >= 0.4) return { level: 'Medium', color: 'warning' as const };
    return { level: 'Low', color: 'success' as const };
  };

  const volatilityInfo = getVolatilityLevel(emotionAnalysis.emotionalVolatility);

  return (
    <Box>
      {/* Dominant Emotion */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Dominant Emotion
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h2">
              {getEmotionIcon(emotionAnalysis.dominantEmotion)}
            </Typography>
            <Box>
              <Typography variant="h5" sx={{ textTransform: 'capitalize' }}>
                {emotionAnalysis.dominantEmotion}
              </Typography>
              <Typography color="text.secondary">
                Most frequent emotion in conversations
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Emotional Volatility */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Emotional Volatility
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Typography variant="h4" color={`${volatilityInfo.color}.main`}>
              {Math.round(emotionAnalysis.emotionalVolatility * 100)}%
            </Typography>
            <Chip 
              label={volatilityInfo.level} 
              color={volatilityInfo.color}
              size="small"
            />
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={emotionAnalysis.emotionalVolatility * 100}
            color={volatilityInfo.color}
            sx={{ height: 8, borderRadius: 4 }}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Measures how much emotions change during conversations
          </Typography>
        </CardContent>
      </Card>

      {/* Support Needed Alert */}
      {emotionAnalysis.supportNeeded && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningIcon />}>
          <Typography variant="subtitle2">
            Support May Be Needed
          </Typography>
          <Typography variant="body2">
            High levels of negative emotions detected. Consider offering additional support or human assistance.
          </Typography>
        </Alert>
      )}

      {/* Peak Emotions */}
      {emotionAnalysis.peakEmotions.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Peak Emotions (High Confidence)
            </Typography>
            <List dense>
              {emotionAnalysis.peakEmotions.slice(0, 5).map((peak, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <Typography variant="h6">
                      {getEmotionIcon(peak.emotion)}
                    </Typography>
                  </ListItemIcon>
                  <ListItemText
                    primary={`${peak.emotion} (${Math.round(peak.confidence * 100)}% confidence)`}
                    secondary={new Date(peak.timestamp).toLocaleString()}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Emotion Transitions */}
      {emotionAnalysis.emotionTransitions.length > 0 && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Emotion Transitions
            </Typography>
            <List dense>
              {emotionAnalysis.emotionTransitions.slice(0, 5).map((transition, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <TimelineIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip 
                          label={transition.from} 
                          size="small"
                          sx={{ bgcolor: getEmotionColor(transition.from), color: 'white' }}
                        />
                        <Typography>→</Typography>
                        <Chip 
                          label={transition.to} 
                          size="small"
                          sx={{ bgcolor: getEmotionColor(transition.to), color: 'white' }}
                        />
                      </Box>
                    }
                    secondary={new Date(transition.timestamp).toLocaleString()}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Escalation Triggers */}
      {emotionAnalysis.escalationTriggers.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Escalation Triggers
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {emotionAnalysis.escalationTriggers.map((trigger, index) => (
                <Chip
                  key={index}
                  label={`${trigger.reason} (${trigger.count})`}
                  color="error"
                  variant="outlined"
                  icon={<WarningIcon />}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default EmotionInsights;
