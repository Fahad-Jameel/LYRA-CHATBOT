import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { Box, Typography, Chip } from '@mui/material';
import { SentimentTrend } from '../../types';

interface SentimentTrendsChartProps {
  data?: {
    dailyTrends: SentimentTrend[];
    overallEmotionDistribution: Record<string, number>;
    period: string;
    totalSessions: number;
  };
}

const SentimentTrendsChart: React.FC<SentimentTrendsChartProps> = ({ data }) => {
  if (!data) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No data available</Typography>
      </Box>
    );
  }

  const { dailyTrends, overallEmotionDistribution, totalSessions } = data;

  // Prepare data for the line chart
  const chartData = dailyTrends.map(trend => ({
    date: new Date(trend.date).toLocaleDateString(),
    sessions: trend.totalSessions,
    confidence: Math.round(trend.averageConfidence * 100),
    escalations: trend.escalationCount,
  }));

  // Prepare data for emotion distribution
  const emotionData = Object.entries(overallEmotionDistribution).map(([emotion, count]) => ({
    emotion,
    count,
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

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Daily Activity Overview
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip label={`Total Sessions: ${totalSessions}`} color="primary" />
          <Chip label={`Period: ${data.period}`} variant="outlined" />
        </Box>
      </Box>

      <Box sx={{ height: 300, mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Sessions and Confidence Over Time
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="sessions" fill="#8884d8" name="Sessions" />
            <Line yAxisId="right" type="monotone" dataKey="confidence" stroke="#82ca9d" name="Avg Confidence %" />
          </LineChart>
        </ResponsiveContainer>
      </Box>

      <Box sx={{ height: 300 }}>
        <Typography variant="subtitle1" gutterBottom>
          Emotion Distribution
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={emotionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="emotion" />
            <YAxis />
            <Tooltip 
              formatter={(value: any, name: string) => [
                name === 'count' ? `${value} messages` : `${value}%`,
                name === 'count' ? 'Count' : 'Percentage'
              ]}
            />
            <Legend />
            <Bar dataKey="count" fill="#8884d8" name="Message Count" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Emotion Breakdown
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {emotionData.map(({ emotion, count, percentage }) => (
            <Chip
              key={emotion}
              label={`${emotion}: ${count} (${percentage}%)`}
              sx={{
                bgcolor: getEmotionColor(emotion),
                color: 'white',
                fontWeight: 'bold',
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default SentimentTrendsChart;
