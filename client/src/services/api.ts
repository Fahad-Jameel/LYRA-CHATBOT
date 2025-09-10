import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { 
  Message, 
  ChatSession, 
  SentimentAnalysis, 
  AnalyticsData,
  SentimentTrend 
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['ChatSession', 'SentimentAnalysis', 'Analytics'],
  endpoints: (builder) => ({
    // Sentiment Analysis endpoints
    analyzeSentiment: builder.mutation<{ success: boolean; data: SentimentAnalysis }, { text: string }>({
      query: (body) => ({
        url: '/sentiment/analyze',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SentimentAnalysis'],
    }),
    
    analyzeBatchSentiment: builder.mutation<{ success: boolean; data: any[] }, { texts: string[] }>({
      query: (body) => ({
        url: '/sentiment/batch',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['SentimentAnalysis'],
    }),
    
    getEmotions: builder.query<{ success: boolean; data: { emotions: string[]; count: number } }, void>({
      query: () => '/sentiment/emotions',
      providesTags: ['SentimentAnalysis'],
    }),
    
    getEmotionKeywords: builder.mutation<{ success: boolean; data: { emotion: string; keywords: string[] } }, { emotion: string }>({
      query: (body) => ({
        url: '/sentiment/emotion-keywords',
        method: 'POST',
        body,
      }),
    }),
    
    // Chat endpoints
    createChatSession: builder.mutation<{ success: boolean; data: { sessionId: string; userId: string; createdAt: Date } }, { userId: string }>({
      query: (body) => ({
        url: '/chat/session',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ChatSession'],
    }),
    
    sendMessage: builder.mutation<{
      success: boolean;
      data: {
        userMessage: Message;
        botResponse: Message;
        session: {
          sessionId: string;
          escalationRequired: boolean;
          escalationReason?: string;
        };
      };
    }, { sessionId: string; message: string; userId: string }>({
      query: (body) => ({
        url: '/chat/message',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ChatSession'],
    }),
    
    getChatSession: builder.query<{ success: boolean; data: ChatSession }, { sessionId: string; userId: string }>({
      query: ({ sessionId, userId }) => `/chat/session/${sessionId}?userId=${userId}`,
      providesTags: (result, error, { sessionId }) => [{ type: 'ChatSession', id: sessionId }],
    }),
    
    getUserChatSessions: builder.query<{ success: boolean; data: { sessions: ChatSession[]; count: number; limit: number; offset: number } }, { userId: string; limit?: number; offset?: number }>({
      query: ({ userId, limit = 10, offset = 0 }) => `/chat/sessions/${userId}?limit=${limit}&offset=${offset}`,
      providesTags: ['ChatSession'],
    }),
    
    endChatSession: builder.mutation<{ success: boolean; data: { sessionId: string; endedAt: Date } }, { sessionId: string; userId: string }>({
      query: ({ sessionId, ...body }) => ({
        url: `/chat/session/${sessionId}/end`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['ChatSession'],
    }),
    
    // Analytics endpoints
    getSentimentTrends: builder.query<{ success: boolean; data: AnalyticsData }, { userId: string; days?: number }>({
      query: ({ userId, days = 7 }) => `/analytics/sentiment-trends/${userId}?days=${days}`,
      providesTags: ['Analytics'],
    }),
    
    getEmotionInsights: builder.query<{ success: boolean; data: any }, { userId: string; timeframe?: string }>({
      query: ({ userId, timeframe = 'week' }) => `/analytics/emotion-insights/${userId}?timeframe=${timeframe}`,
      providesTags: ['Analytics'],
    }),
    
    getResponseEffectiveness: builder.query<{ success: boolean; data: any }, { userId: string; days?: number }>({
      query: ({ userId, days = 7 }) => `/analytics/response-effectiveness/${userId}?days=${days}`,
      providesTags: ['Analytics'],
    }),
    
    updateDailyAnalytics: builder.mutation<{ success: boolean; message: string; usersUpdated: number }, void>({
      query: () => ({
        url: '/analytics/update-daily',
        method: 'POST',
      }),
      invalidatesTags: ['Analytics'],
    }),
  }),
});

export const {
  useAnalyzeSentimentMutation,
  useAnalyzeBatchSentimentMutation,
  useGetEmotionsQuery,
  useGetEmotionKeywordsMutation,
  useCreateChatSessionMutation,
  useSendMessageMutation,
  useGetChatSessionQuery,
  useGetUserChatSessionsQuery,
  useEndChatSessionMutation,
  useGetSentimentTrendsQuery,
  useGetEmotionInsightsQuery,
  useGetResponseEffectivenessQuery,
  useUpdateDailyAnalyticsMutation,
} = api;
