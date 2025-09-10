const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  /**
   * Generate emotion-aware response using Gemini
   */
  async generateResponse(userMessage, sentimentData, conversationHistory = []) {
    try {
      const { emotion, confidence, scores } = sentimentData;
      const responseTone = this.getResponseTone(sentimentData);
      
      // Build context for the AI
      const context = this.buildContext(conversationHistory, sentimentData);
      
      // Create emotion-aware prompt
      const prompt = this.createEmotionAwarePrompt(userMessage, emotion, responseTone, context);
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return {
        content: text.trim(),
        tone: responseTone,
        emotion: emotion,
        confidence: confidence,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      return this.getFallbackResponse(sentimentData);
    }
  }

  /**
   * Build conversation context for better responses
   */
  buildContext(conversationHistory, sentimentData) {
    const recentMessages = conversationHistory.slice(-6); // Last 6 messages
    let context = '';
    
    if (recentMessages.length > 0) {
      context = 'Recent conversation context:\n';
      recentMessages.forEach(msg => {
        const role = msg.sender === 'user' ? 'User' : 'Assistant';
        context += `${role}: ${msg.content}\n`;
      });
    }
    
    return context;
  }

  /**
   * Create emotion-aware prompt for Gemini
   */
  createEmotionAwarePrompt(userMessage, emotion, responseTone, context) {
    const emotionGuidelines = this.getEmotionGuidelines(emotion, responseTone);
    
    return `You are an empathetic AI assistant that adapts its responses based on the user's emotional state. 

Current user emotion: ${emotion}
Response tone: ${responseTone}

${emotionGuidelines}

${context}

User's current message: "${userMessage}"

Please respond in a way that:
1. Acknowledges the user's emotional state
2. Provides helpful and relevant information
3. Uses an appropriate tone (${responseTone})
4. Shows empathy and understanding
5. Keeps the response concise but meaningful
6. Avoids being overly clinical or robotic

Response:`;
  }

  /**
   * Get emotion-specific response guidelines
   */
  getEmotionGuidelines(emotion, responseTone) {
    const guidelines = {
      happy: `The user seems happy and positive. Respond with enthusiasm and match their positive energy while being helpful.`,
      excited: `The user is excited about something. Share in their excitement and be encouraging.`,
      sad: `The user appears sad or down. Be gentle, empathetic, and offer comfort or support. Avoid being overly cheerful.`,
      worried: `The user seems worried or anxious. Be reassuring, calm, and provide clear, helpful information.`,
      angry: `The user appears frustrated or angry. Stay calm, acknowledge their feelings, and focus on solutions.`,
      frustrated: `The user is frustrated. Be understanding, patient, and focus on helping them resolve their issue.`,
      confused: `The user seems confused. Be clear, patient, and break down information into simple, understandable parts.`,
      neutral: `The user's emotional state is neutral. Be professional, helpful, and friendly.`
    };

    return guidelines[emotion] || guidelines.neutral;
  }

  /**
   * Get appropriate response tone based on sentiment
   */
  getResponseTone(sentimentData) {
    const { emotion, confidence, scores } = sentimentData;
    
    if (confidence < 0.3) {
      return 'professional';
    }

    switch (emotion) {
      case 'happy':
      case 'excited':
        return 'cheerful';
      case 'sad':
      case 'worried':
        return 'empathetic';
      case 'angry':
      case 'frustrated':
        return 'supportive';
      case 'confused':
        return 'supportive';
      default:
        return 'professional';
    }
  }

  /**
   * Fallback response when Gemini API fails
   */
  getFallbackResponse(sentimentData) {
    const { emotion } = sentimentData;
    
    const fallbackResponses = {
      happy: "I'm glad you're feeling positive! How can I help you today?",
      excited: "That's exciting! I'd love to help you with whatever you need.",
      sad: "I'm sorry you're feeling down. I'm here to help if you'd like to talk about anything.",
      worried: "I understand you might be feeling worried. I'm here to help and support you.",
      angry: "I can see you're frustrated. Let me help you work through this.",
      frustrated: "I understand your frustration. Let's work together to find a solution.",
      confused: "I'm here to help clarify things for you. What would you like to know more about?",
      neutral: "Hello! How can I assist you today?"
    };

    return {
      content: fallbackResponses[emotion] || fallbackResponses.neutral,
      tone: this.getResponseTone(sentimentData),
      emotion: emotion,
      confidence: 0.5,
      timestamp: new Date(),
      isFallback: true
    };
  }

  /**
   * Analyze conversation for escalation needs
   */
  async analyzeForEscalation(conversationHistory) {
    try {
      const recentMessages = conversationHistory.slice(-10);
      const conversationText = recentMessages
        .map(msg => `${msg.sender}: ${msg.content}`)
        .join('\n');

      const prompt = `Analyze this conversation for signs that human intervention might be needed:

${conversationText}

Look for:
1. High levels of frustration or anger
2. Mentions of self-harm or suicide
3. Technical issues that can't be resolved
4. Billing or account problems
5. Requests to speak to a human

Respond with:
- ESCALATE: [reason] if escalation is needed
- CONTINUE: if the conversation can continue with AI assistance

Response:`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();

      if (text.startsWith('ESCALATE:')) {
        return {
          needsEscalation: true,
          reason: text.replace('ESCALATE:', '').trim(),
          priority: this.determinePriority(text)
        };
      }

      return { needsEscalation: false };
    } catch (error) {
      console.error('Escalation analysis error:', error);
      return { needsEscalation: false };
    }
  }

  /**
   * Determine escalation priority
   */
  determinePriority(escalationText) {
    const urgentKeywords = ['suicide', 'self-harm', 'emergency', 'crisis'];
    const highKeywords = ['angry', 'furious', 'complaint', 'billing'];
    
    const text = escalationText.toLowerCase();
    
    if (urgentKeywords.some(keyword => text.includes(keyword))) {
      return 'urgent';
    } else if (highKeywords.some(keyword => text.includes(keyword))) {
      return 'high';
    }
    
    return 'medium';
  }
}

module.exports = new GeminiService();
