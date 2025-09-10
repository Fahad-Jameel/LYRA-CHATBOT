import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { Box, Typography, Chip, LinearProgress } from '@mui/material';

interface ResponseEffectivenessChartProps {
  data?: {
    responseAnalysis: {
      toneEffectiveness: Record<string, {
        effectiveness: number;
        totalResponses: number;
        positiveOutcomes: number;
        negativeOutcomes: number;
      }>;
      averageResponseTime: number;
      userSatisfaction: number;
      escalationRate: number;
    };
    period: string;
    totalSessions: number;
  };
}

const ResponseEffectivenessChart: React.FC<ResponseEffectivenessChartProps> = ({ data }) => {
  if (!data) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No data available</Typography>
      </Box>
    );
  }

  const { responseAnalysis, totalSessions } = data;

  // Prepare data for tone effectiveness chart
  const toneData = Object.entries(responseAnalysis.toneEffectiveness).map(([tone, stats]) => ({
    tone,
    effectiveness: Math.round(stats.effectiveness),
    totalResponses: stats.totalResponses,
    positiveOutcomes: stats.positiveOutcomes,
    negativeOutcomes: stats.negativeOutcomes,
  }));

  const getToneColor = (tone: string) => {
    const colors: Record<string, string> = {
      empathetic: '#4caf50',
      supportive: '#2196f3',
      cheerful: '#ff9800',
      professional: '#757575',
      neutral: '#9e9e9e',
    };
    return colors[tone] || colors.neutral;
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Response Effectiveness Overview
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Chip 
            label={`Satisfaction: ${Math.round(responseAnalysis.userSatisfaction)}%`} 
            color="success" 
          />
          <Chip 
            label={`Escalation Rate: ${Math.round(responseAnalysis.escalationRate)}%`} 
            color={responseAnalysis.escalationRate > 20 ? 'error' : 'success'}
          />
          <Chip 
            label={`Avg Response Time: ${Math.round(responseAnalysis.averageResponseTime / 1000)}s`} 
            variant="outlined"
          />
        </Box>
      </Box>

      <Box sx={{ height: 300, mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Tone Effectiveness
        </Typography>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={toneData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="tone" />
            <YAxis />
            <Tooltip 
              formatter={(value: any, name: string) => [
                name === 'effectiveness' ? `${value}%` : value,
                name === 'effectiveness' ? 'Effectiveness' : 
                name === 'totalResponses' ? 'Total Responses' :
                name === 'positiveOutcomes' ? 'Positive Outcomes' : 'Negative Outcomes'
              ]}
            />
            <Legend />
            <Bar dataKey="effectiveness" fill="#8884d8" name="Effectiveness %" />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Tone Performance Details
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {toneData.map(({ tone, effectiveness, totalResponses, positiveOutcomes, negativeOutcomes }) => (
            <Box key={tone} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                  {tone} Tone
                </Typography>
                <Chip 
                  label={`${effectiveness}% effective`}
                  sx={{ 
                    bgcolor: getToneColor(tone),
                    color: 'white',
                    fontWeight: 'bold',
                  }}
                />
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={effectiveness} 
                sx={{ mb: 1, height: 8, borderRadius: 4 }}
              />
              <Box sx={{ display: 'flex', gap: 2, fontSize: '0.875rem' }}>
                <Typography color="text.secondary">
                  Total: {totalResponses}
                </Typography>
                <Typography color="success.main">
                  Positive: {positiveOutcomes}
                </Typography>
                <Typography color="error.main">
                  Negative: {negativeOutcomes}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <Box>
        <Typography variant="subtitle1" gutterBottom>
          Performance Metrics
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 2 }}>
          <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {Math.round(responseAnalysis.userSatisfaction)}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              User Satisfaction
            </Typography>
          </Box>
          
          <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
            <Typography variant="h4" color="info.main">
              {Math.round(responseAnalysis.averageResponseTime / 1000)}s
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Avg Response Time
            </Typography>
          </Box>
          
          <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
            <Typography 
              variant="h4" 
              color={responseAnalysis.escalationRate > 20 ? 'error.main' : 'success.main'}
            >
              {Math.round(responseAnalysis.escalationRate)}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Escalation Rate
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ResponseEffectivenessChart;
