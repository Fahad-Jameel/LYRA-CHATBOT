import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Psychology as PsychologyIcon,
  Assessment as AssessmentIcon,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useGetSentimentTrendsQuery, useGetEmotionInsightsQuery, useGetResponseEffectivenessQuery } from '../../services/api';
import SentimentTrendsChart from './SentimentTrendsChart';
import EmotionDistributionChart from './EmotionDistributionChart';
import ResponseEffectivenessChart from './ResponseEffectivenessChart';
import EmotionInsights from './EmotionInsights';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`analytics-tabpanel-${index}`}
      aria-labelledby={`analytics-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AnalyticsDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const { currentSession } = useSelector((state: RootState) => state.chat);
  
  const userId = currentSession?.userId || 'demo-user';
  
  const {
    data: sentimentTrends,
    isLoading: trendsLoading,
    error: trendsError,
  } = useGetSentimentTrendsQuery({ userId, days: 7 });
  
  const {
    data: emotionInsights,
    isLoading: insightsLoading,
    error: insightsError,
  } = useGetEmotionInsightsQuery({ userId, timeframe: 'week' });
  
  const {
    data: responseEffectiveness,
    isLoading: effectivenessLoading,
    error: effectivenessError,
  } = useGetResponseEffectivenessQuery({ userId, days: 7 });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (!currentSession) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Alert severity="info">
          Please start a chat session to view analytics.
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper elevation={1} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="analytics tabs"
          sx={{ px: 2 }}
        >
          <Tab
            icon={<TrendingUpIcon />}
            label="Trends"
            id="analytics-tab-0"
            aria-controls="analytics-tabpanel-0"
          />
          <Tab
            icon={<PsychologyIcon />}
            label="Emotions"
            id="analytics-tab-1"
            aria-controls="analytics-tabpanel-1"
          />
          <Tab
            icon={<AssessmentIcon />}
            label="Effectiveness"
            id="analytics-tab-2"
            aria-controls="analytics-tabpanel-2"
          />
        </Tabs>
      </Paper>

      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Sentiment Trends (Last 7 Days)
                  </Typography>
                  {trendsLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : trendsError ? (
                    <Alert severity="error">
                      Failed to load sentiment trends
                    </Alert>
                  ) : (
                    <SentimentTrendsChart data={sentimentTrends?.data} />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Emotion Distribution
                  </Typography>
                  {insightsLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : insightsError ? (
                    <Alert severity="error">
                      Failed to load emotion insights
                    </Alert>
                  ) : (
                    <EmotionDistributionChart data={emotionInsights?.data} />
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Emotion Insights
                  </Typography>
                  {insightsLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : insightsError ? (
                    <Alert severity="error">
                      Failed to load emotion insights
                    </Alert>
                  ) : (
                    <EmotionInsights data={emotionInsights?.data} />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Response Effectiveness
                  </Typography>
                  {effectivenessLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                      <CircularProgress />
                    </Box>
                  ) : effectivenessError ? (
                    <Alert severity="error">
                      Failed to load response effectiveness data
                    </Alert>
                  ) : (
                    <ResponseEffectivenessChart data={responseEffectiveness?.data} />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Box>
    </Box>
  );
};

export default AnalyticsDashboard;
