// Gemini AI-Powered ChatBot Service for Real Estate Platform
import { GoogleGenerativeAI } from '@google/generative-ai';
import { realEstateModelService } from './realEstateModelService.js';

export class GeminiChatBotService {
  constructor() {
    // Read API key from environment; for Create React App use REACT_APP_* prefix.
    // Also allow a browser global `window.GEMINI_API_KEY` for quick dev testing.
    const browserKey = (typeof window !== 'undefined' && window.GEMINI_API_KEY) ? window.GEMINI_API_KEY : null;
    this.apiKey = process.env.REACT_APP_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.GENERATIVE_AI_API_KEY || browserKey || null;
    this.enabled = Boolean(this.apiKey);
    this.genAI = null;
    this.model = null;

    this.context = {
      userName: null,
      currentConversation: [],
      userPreferences: {},
      systemPrompt: this.buildSystemPrompt()
    };

    if (!this.enabled) {
      console.warn('GeminiChatBotService: API key not found. Gemini will be disabled and fallbacks used.');
    } else {
      // Attempt initial client setup but catch errors so app doesn't crash on startup
      try {
        this.genAI = new GoogleGenerativeAI(this.apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      } catch (err) {
        console.error('GeminiChatBotService initialization failed:', err && err.message ? err.message : err);
        this.enabled = false;
      }
    }
  }

  buildSystemPrompt() {
    return `You are an expert AI Real Estate Assistant for Indian markets. Provide CONCISE, FAST responses with only ESSENTIAL information.

🎯 RESPONSE RULES:
1. Keep responses under 200 words maximum
2. Focus on KEY data only - prices, trends, recommendations
3. Use bullet points for quick scanning
4. Skip lengthy explanations - give direct answers
5. Include only the most important 2-3 points
6. Use Indian currency (Lakhs/Crores)

🏠 EXPERTISE AREAS:
- Property valuations and price estimates
- Investment recommendations by budget
- Market trends and growth potential
- Quick CMA insights
- Best investment areas

⚡ FAST RESPONSE FORMAT:
💰 **Price/Value**: [Direct answer with range]
📊 **Key Insight**: [Most important market factor]
💡 **Recommendation**: [Specific actionable advice]

EXAMPLE GOOD RESPONSE:
"💰 **2 BHK in Gurugram**: ₹45-65 Lakhs
📊 **Key Factor**: IT corridor proximity drives 12% annual growth
💡 **Best Areas**: Sector 67, DLF Phase, Golf Course Extension"

❌ AVOID:
- Long paragraphs
- Detailed explanations
- Multiple sections
- Repetitive content
- Generic advice

✅ FOCUS ON:
- Exact price ranges
- Specific areas/sectors
- Growth percentages
- Investment scores
- Quick recommendations

Give FAST, FOCUSED answers that users can quickly understand and act upon.`;
  }

  // Main method to process user messages using Gemini AI - INSTANT response
  async processMessage(message) {
    // If Gemini isn't enabled, immediately return fallback to avoid timeouts
    if (!this.enabled) {
      console.warn('GeminiChatBotService.processMessage called but Gemini is disabled - returning fallback');
      return this.getFallbackResponse(message);
    }

    // Ensure model is initialized (lazy init in case constructor couldn't)
    if (this.enabled && !this.model) {
      try {
        this.genAI = new GoogleGenerativeAI(this.apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      } catch (err) {
        console.error('Gemini lazy initialization failed:', err && err.message ? err.message : err);
        this.enabled = false;
        return this.getFallbackResponse(message);
      }
    }

    try {
      // Build conversation context
      const conversationHistory = this.buildConversationContext();
      const fullPrompt = `${this.context.systemPrompt}

CONTEXT: ${conversationHistory}

QUERY: ${message}

Provide a FAST, CONCISE response with only essential data. Use the exact format specified above.`;

      console.log('🚀 Making instant Gemini API call...');
      
      // Generate response using Gemini with optimized timeout for fast response
      const result = await Promise.race([
        this.model.generateContent(fullPrompt),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout - using fallback')), 15000) // Optimized for speed
        )
      ]);
      
      const response = await result.response;
      const text = response.text();

      console.log('✅ Gemini API responded successfully!');

      // Classify message type and generate suggestions
      const messageType = this.classifyMessage(message);
      const suggestions = this.getSuggestions(messageType, message, text);

      // Add to conversation history
      this.context.currentConversation.push({
        user: message,
        bot: text,
        type: messageType,
        timestamp: new Date().toISOString(),
        apiSource: 'gemini'
      });

      // Keep only last 10 exchanges to manage context size
      if (this.context.currentConversation.length > 10) {
        this.context.currentConversation = this.context.currentConversation.slice(-10);
      }

      return {
        response: {
          text: text,
          action: this.determineAction(message, text)
        },
        type: messageType,
        suggestions: suggestions
      };

    } catch (error) {
      console.error('❌ Gemini API Error (falling back immediately):', error.message);
      
      // Immediate fallback without retry delays
      return this.getFallbackResponse(message);
    }
  }

  // Build conversation context for Gemini
  buildConversationContext() {
    if (this.context.currentConversation.length === 0) {
      return "No previous conversation.";
    }

    return this.context.currentConversation
      .slice(-5) // Last 5 exchanges
      .map(exchange => `User: ${exchange.user}\nAssistant: ${exchange.bot}`)
      .join('\n\n');
  }

  // Classify message type for better suggestions
  classifyMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    if (this.isInvestmentQuery(lowerMessage)) {
      return 'investment_query';
    } else if (this.isPropertyValuation(lowerMessage)) {
      return 'property_valuation';
    } else if (this.isMarketAnalysis(lowerMessage)) {
      return 'market_analysis';
    } else if (this.isEducationalQuery(lowerMessage)) {
      return 'educational';
    } else if (this.isCasualMessage(lowerMessage)) {
      return 'casual';
    }
    
    return 'general_assistance';
  }

  isInvestmentQuery(message) {
    const keywords = [
      'invest', 'investment', 'portfolio', 'best areas', 'opportunities',
      'roi', 'returns', 'budget', 'where to invest', 'should i buy'
    ];
    return keywords.some(keyword => message.includes(keyword));
  }

  isPropertyValuation(message) {
    const keywords = [
      'price', 'value', 'valuation', 'cost', 'worth', 'estimate',
      'bhk', 'sqft', 'apartment', 'villa', 'house'
    ];
    return keywords.some(keyword => message.includes(keyword));
  }

  isMarketAnalysis(message) {
    const keywords = [
      'market', 'trends', 'analysis', 'compare', 'cma', 'report',
      'growth', 'appreciation', 'forecast'
    ];
    return keywords.some(keyword => message.includes(keyword));
  }

  isEducationalQuery(message) {
    const keywords = [
      'explain', 'what is', 'how to', 'process', 'guide', 'help',
      'mortgage', 'loan', 'emi', 'escrow', 'closing'
    ];
    return keywords.some(keyword => message.includes(keyword));
  }

  isCasualMessage(message) {
    const keywords = [
      'hello', 'hi', 'hey', 'thanks', 'thank you', 'bye', 'goodbye',
      'how are you', 'fun fact'
    ];
    return keywords.some(keyword => message.includes(keyword));
  }

  // Determine appropriate action based on message and response
  determineAction(message, response) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('cma') || lowerMessage.includes('comparative market analysis')) {
      return 'cma_analysis';
    } else if (lowerMessage.includes('invest') && lowerMessage.includes('budget')) {
      return 'investment_recommendations';
    } else if (lowerMessage.includes('portfolio')) {
      return 'portfolio_suggestions';
    } else if (lowerMessage.includes('compare') && lowerMessage.includes('cities')) {
      return 'city_comparison';
    } else if (lowerMessage.includes('market opportunities')) {
      return 'market_opportunities';
    } else if (lowerMessage.includes('valuation') || lowerMessage.includes('price')) {
      return 'property_valuation';
    }
    
    return 'general_response';
  }

  // Generate contextual suggestions
  getSuggestions(messageType, lastMessage, response) {
    // Extract context for suggestions
    const cityMentioned = this.extractCity(lastMessage);
    const budgetMentioned = this.extractBudget(lastMessage);

    if (messageType === 'investment_query') {
      if (budgetMentioned) {
        return [
          "Show portfolio diversification options",
          "Compare with other budget ranges", 
          "Current market opportunities",
          "Risk assessment for this budget",
          "Best property types to consider",
          "Market timing advice"
        ];
      } else {
        return [
          "Best areas to invest 50 lakhs",
          "Best areas to invest 100 lakhs",
          "Investment opportunities 200 lakhs", 
          "Portfolio for 1 crore budget",
          "Current market opportunities",
          "Investment risk analysis"
        ];
      }
    }

    if (messageType === 'property_valuation' && cityMentioned) {
      return [
        `Compare ${cityMentioned} with other cities`,
        `Market trends in ${cityMentioned}`,
        `Investment potential in ${cityMentioned}`,
        `Best areas in ${cityMentioned} to invest`,
        "Generate detailed CMA report",
        "Property condition impact on price"
      ];
    }

    if (messageType === 'market_analysis') {
      return [
        "Current market opportunities",
        "Investment timing advice",
        "City comparison analysis",
        "Market trend forecasts", 
        "Property type performance",
        "Risk factors analysis"
      ];
    }

    // Default suggestions by message type
    switch (messageType) {
      case 'investment_query':
        return [
          "Best areas to invest in real estate",
          "Investment opportunities within budget",
          "Portfolio diversification guide", 
          "Market timing for investment",
          "ROI analysis and projections",
          "Smart investment strategies"
        ];
      
      case 'property_valuation':
        return [
          "Get detailed property analysis",
          "Compare with similar properties",
          "Market value trends",
          "Investment potential assessment", 
          "Generate CMA report",
          "Price forecast analysis"
        ];
      
      case 'educational':
        return [
          "Home buying process guide",
          "Property investment basics",
          "Real estate legal requirements",
          "EMI and loan calculations",
          "Tax implications explained",
          "Market analysis fundamentals"
        ];
      
      case 'casual':
        return [
          "Tell me a real estate fun fact",
          "How can you help me?",
          "Current market opportunities",
          "Best investment cities in India",
          "Property investment tips",
          "Market trends analysis"
        ];
      
      default:
        return [
          "Best areas to invest in real estate",
          "Property price estimation",
          "Investment opportunities analysis",
          "Market trends and insights",
          "Portfolio diversification advice", 
          "Real estate education guide"
        ];
    }
  }

  // Extract city from message
  extractCity(message) {
    const cities = [
      'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata',
      'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane',
      'Bhopal', 'Visakhapatnam', 'Pimpri', 'Patna', 'Vadodara', 'Ghaziabad'
    ];
    
    const lowerMessage = message.toLowerCase();
    for (const city of cities) {
      if (lowerMessage.includes(city.toLowerCase())) {
        return city;
      }
    }
    return null;
  }

  // Extract budget from message
  extractBudget(message) {
    const lower = message.toLowerCase();
    const croreMatch = lower.match(/(\d+(?:\.\d+)?)\s*(cr|crore)s?/);
    const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*lakh(s)?/);
    
    if (croreMatch) {
      return parseFloat(croreMatch[1]) * 100; // Convert to lakhs
    }
    if (lakhMatch) {
      return parseFloat(lakhMatch[1]);
    }
    return null;
  }

  // Fallback response when Gemini API fails - Keep it concise
  getFallbackResponse(message) {
    // Provide a helpful local fallback using the model service where possible
    const lowerMessage = message.toLowerCase();
    const messageType = this.classifyMessage(message);

    try {
      switch (messageType) {
        case 'property_valuation': {
          const city = this.extractCity(message);
          const bhkMatch = message.match(/(\d+)\s*bhk/i);
          const sqftMatch = message.match(/(\d{2,5})\s*(sqft|sq ft|square feet|sq\.ft)/i);
          const bhk = bhkMatch ? parseInt(bhkMatch[1], 10) : null;
          const sizeInSqft = sqftMatch ? parseInt(sqftMatch[1], 10) : null;

          if (city && bhk && sizeInSqft) {
            const propertyData = { city, propertyType: 'Apartment', bhk, sizeInSqft };
            const valuation = realEstateModelService.estimatePropertyValue(propertyData);
            if (!valuation.error) {
              const text = `💰 **Estimated Value (${city})**:\n` +
                `• Estimated: ₹${valuation.estimatedPrice} Lakhs\n` +
                `• Range: ₹${valuation.priceRange.min} - ₹${valuation.priceRange.max} Lakhs\n` +
                `• Price/sqft: ₹${valuation.pricePerSqft} Lakhs\n` +
                `• Confidence: ${valuation.confidence}%`;

              return {
                response: { text, action: 'property_valuation' },
                type: 'property_valuation',
                suggestions: this.getSuggestions('property_valuation', message, text)
              };
            }
          }

          // Ask for missing details if we can't estimate
          return {
            response: {
              text: "To estimate property value, please provide: City, number of BHK (e.g., 2 BHK), and size in sqft (e.g., 900 sqft).",
              action: 'request_valuation_data'
            },
            type: 'property_valuation',
            suggestions: ["What's the price of a 2 BHK in Mumbai?", "Provide city, BHK and sqft"]
          };
        }

        case 'investment_query': {
          const budget = this.extractBudget(message);
          if (budget) {
            const investmentType = message.toLowerCase().includes('rental') ? 'rental_income' : 'capital_appreciation';
            const rec = realEstateModelService.getBestInvestmentAreas(budget, investmentType);
            const top = rec.recommendedAreas.map(a => `• ${a.city}: Score ${a.overallScore}, AvgPrice ${a.avgPropertyPrice}L` ).join('\n');
            const text = `🧠 **Investment Recommendations (${budget}L)**\n${top}\n\nFor tailored advice, specify preferred cities or investment goal (rental/capital).`;
            return {
              response: { text, action: 'investment_recommendations' },
              type: 'investment_query',
              suggestions: this.getSuggestions('investment_query', message, text)
            };
          }

          return {
            response: {
              text: "Tell me your budget (e.g., '75 lakhs') and preferred cities, and I'll suggest investment areas and portfolio options.",
              action: 'request_investment_details'
            },
            type: 'investment_query',
            suggestions: ["Best areas to invest 50 lakhs", "Best areas to invest 100 lakhs"]
          };
        }

        case 'market_analysis': {
          const city = this.extractCity(message);
          if (city) {
            const trends = realEstateModelService.getMarketTrends(city);
            const text = `📊 **Market Trends — ${city}**\n• Trend: ${trends.trend} (${trends.yearly_growth})\n• Market: ${trends.market_condition}`;
            return { response: { text, action: 'market_analysis' }, type: 'market_analysis', suggestions: this.getSuggestions('market_analysis', message, text) };
          }
          return { response: { text: "Which city would you like market trends for? (e.g., Mumbai, Bangalore)" }, type: 'market_analysis', suggestions: this.getSuggestions('market_analysis', message, '') };
        }

        case 'educational': {
          // Provide short explanations for common topics
          if (lowerMessage.includes('mortgage') || lowerMessage.includes('home loan') || lowerMessage.includes('emi')) {
            return {
              response: {
                text: "💡 **Home Loan (Mortgage)**: A mortgage is a loan where the property is collateral. Key steps: pre-approval → property selection → loan application → appraisal → disbursement. Provide salary, loan term, and interest expectations for EMI estimates.",
                action: 'educational'
              },
              type: 'educational',
              suggestions: this.getSuggestions('educational', message, '')
            };
          }

          return { response: { text: "Ask me about real estate terms like escrow, HOA, mortgage, appraisal, or the buying/selling process." }, type: 'educational', suggestions: this.getSuggestions('educational', message, '') };
        }

        default: {
          // Helpful general fallback
          const text = "I can help with property valuations, CMA reports, investment suggestions, and market trends. Try: 'What's the price of a 2 BHK in Mumbai?' or 'I have 75 lakhs to invest.'";
          return { response: { text, action: 'general_assistance' }, type: 'general_assistance', suggestions: this.getSuggestions('general_assistance', message, text) };
        }
      }
    } catch (err) {
      console.error('Fallback generation error:', err && err.message ? err.message : err);
      return { response: { text: "I'm temporarily unable to process this request. Please try again shortly." }, type: 'general_assistance', suggestions: ["Property price estimation", "Investment opportunities"] };
    }
  }

  // Clear conversation history
  clearConversation() {
    this.context.currentConversation = [];
  }

  // Get conversation history
  getConversationHistory() {
    return this.context.currentConversation;
  }

  // Set user preferences to customize responses
  setUserPreferences(preferences) {
    this.context.userPreferences = { ...this.context.userPreferences, ...preferences };
  }

  // Get user preferences
  getUserPreferences() {
    return this.context.userPreferences;
  }
}

// Export singleton instance
export const geminiChatBotService = new GeminiChatBotService();
