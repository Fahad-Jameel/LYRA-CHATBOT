export interface Message {
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  sentiment?: {
    emotion: string;
    confidence: number;
    scores: {
      positive: number;
      negative: number;
      neutral: number;
      compound: number;
    };
  };
  responseTone?: string;
}

export interface ChatSession {
  sessionId: string;
  userId: string;
  messages: Message[];
  overallSentiment: {
    dominant: string;
    averageConfidence: number;
    sentimentTrend: 'improving' | 'declining' | 'stable';
  };
  escalationRequired: boolean;
  escalationReason?: string;
  createdAt: Date;
  updatedAt: Date;
  endedAt?: Date;
}

export interface SentimentAnalysis {
  emotion: string;
  confidence: number;
  scores: {
    positive: number;
    negative: number;
    neutral: number;
    compound: number;
  };
  details?: any;
}

export interface EmotionData {
  emotion: string;
  count: number;
  percentage: number;
}

export interface SentimentTrend {
  date: string;
  totalSessions: number;
  dominantEmotions: Record<string, number>;
  averageConfidence: number;
  escalationCount: number;
}

export interface AnalyticsData {
  dailyTrends: SentimentTrend[];
  overallEmotionDistribution: Record<string, number>;
  period: string;
  totalSessions: number;
}

export interface EscalationData {
  reason: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: Date;
}

export interface UserTyping {
  userId: string;
  isTyping: boolean;
}
