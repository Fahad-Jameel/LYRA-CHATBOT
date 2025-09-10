import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Box, Typography, Chip } from '@mui/material';

interface EmotionDistributionChartProps {
  data?: {
    emotionAnalysis: {
      dominantEmotion: string;
      emotionalVolatility: number;
      supportNeeded: boolean;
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

const EmotionDistributionChart: React.FC<EmotionDistributionChartProps> = ({ data }) => {
  if (!data) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No data available</Typography>
      </Box>
    );
  }

  const { emotionAnalysis, emotionDistribution, totalSessions } = data;

  // Prepare data for pie chart
  const pieData = Object.entries(emotionDistribution).map(([emotion, count]) => ({
    name: emotion,
    value: count,
    percentage: Math.round((count / totalSessions) * 100),
  }));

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

  const COLORS = pieData.map(item => getEmotionColor(item.name));

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Emotion Distribution
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Chip 
            label={`Dominant: ${emotionAnalysis.dominantEmotion}`} 
            color="primary" 
            sx={{ fontWeight: 'bold' }}
          />
          <Chip 
            label={`Volatility: ${Math.round(emotionAnalysis.emotionalVolatility * 100)}%`} 
            variant="outlined"
          />
          <Chip 
            label={emotionAnalysis.supportNeeded ? 'Support Needed' : 'Stable'} 
            color={emotionAnalysis.supportNeeded ? 'warning' : 'success'}
          />
        </Box>
      </Box>

      <Box sx={{ height: 300, mb: 3 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name} (${percentage}%)`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: any, name: string) => [
                `${value} messages`,
                'Count'
              ]}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Box>

      {emotionAnalysis.peakEmotions.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Peak Emotions (High Confidence)
          </Typography>
          <Box sx={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emotionAnalysis.peakEmotions.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="emotion" />
                <YAxis />
                <Tooltip 
                  formatter={(value: any) => [`${Math.round(value * 100)}%`, 'Confidence']}
                />
                <Bar dataKey="confidence" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      )}

      {emotionAnalysis.escalationTriggers.length > 0 && (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Escalation Triggers
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {emotionAnalysis.escalationTriggers.map(({ reason, count }) => (
              <Chip
                key={reason}
                label={`${reason}: ${count}`}
                color="error"
                variant="outlined"
              />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default EmotionDistributionChart;
