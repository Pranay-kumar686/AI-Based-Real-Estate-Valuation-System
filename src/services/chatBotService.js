// ChatBot AI Service for Real Estate Platform - Now Powered by Google Gemini
import { realEstateModelService } from './realEstateModelService.js';
import { geminiChatBotService } from './geminiChatbotService.js';

export class ChatBotService {
  constructor() {
    this.context = {
      userName: null,
      currentConversation: [],
      userPreferences: {},
      pendingPropertyData: null
    };
    this.modelService = realEstateModelService;
    this.geminiService = geminiChatBotService; // New Gemini-powered service
  }

  // Main method to process user messages - Prioritizing existing model first
  async processMessage(message) {

    // Detect compound messages (multiple questions) and split them
    const splitByPunct = message.split(/[\n;!?]+/).map(s => s.trim()).filter(Boolean);
    let subMessages = splitByPunct;

    if (subMessages.length === 1) {
      // Look for multiple city or BHK mentions to split by ' and ' or commas
      const cities = (message.match(/\b(Mumbai|Delhi|Bangalore|Hyderabad|Chennai|Pune|Kolkata|Ahmedabad|Jaipur|Lucknow|Kanpur|Nagpur|Indore|Thane|Bhopal|Visakhapatnam|Pimpri|Patna|Vadodara|Ghaziabad)\b/gi) || []);
      const bhkMatches = (message.match(/\d+\s*bhk/gi) || []);
      if ((cities.length > 1) || (bhkMatches.length > 1)) {
        // split on ' and ' or commas to get separate queries
        const parts = message.split(/\band\b|,/i).map(s => s.trim()).filter(Boolean);
        // Keep parts that contain a city or bhk or price keywords
        subMessages = parts.filter(p => /\b(bhk|sqft|price|value|valuation|invest|investment)\b/i.test(p) || (p.split(/\s+/).length < 6 && /\b(Mumbai|Delhi|Bangalore|Hyderabad|Chennai|Pune)\b/i.test(p)) );
        if (subMessages.length === 0) subMessages = parts; // fallback
      }
    }

    if (subMessages.length > 1) {
      // Process each sub-message individually and aggregate results
      const aggregatedTexts = [];
      const aggregatedSuggestions = new Set();
      const types = [];

      for (const sub of subMessages) {
        try {
          const messageType = this.classifyMessage(sub);
          let responseObj = null;

          try {
            const existingResponse = await this.generateResponse(sub, messageType);
            const isValidResponse = this.isValidExistingResponse(existingResponse, messageType);
            if (isValidResponse) {
              responseObj = { response: existingResponse, type: messageType, suggestions: this.getSuggestions(messageType, sub, existingResponse) };
              this.context.currentConversation.push({ user: sub, bot: existingResponse, type: messageType, timestamp: new Date().toISOString(), source: 'existing_model' });
            }
          } catch (err) {
            console.error('Existing model error (sub):', err);
          }

          if (!responseObj) {
            try {
              const geminiResponse = await this.geminiService.processMessage(sub);
              responseObj = { response: geminiResponse.response, type: geminiResponse.type, suggestions: geminiResponse.suggestions };
              this.context.currentConversation.push({ user: sub, bot: geminiResponse.response, type: geminiResponse.type, timestamp: new Date().toISOString(), source: 'gemini_ai' });
            } catch (err) {
              console.error('Gemini error (sub):', err);
              const fallback = this.getFinalFallbackResponse(sub, messageType);
              responseObj = { response: fallback, type: 'fallback_response', suggestions: this.getSuggestions('general_assistance', sub, fallback) };
              this.context.currentConversation.push({ user: sub, bot: fallback, type: 'fallback_response', timestamp: new Date().toISOString(), source: 'fallback' });
            }
          }

          const text = (responseObj.response && responseObj.response.text) ? responseObj.response.text : String(responseObj.response);
          aggregatedTexts.push(text);
          (responseObj.suggestions || []).forEach(s => aggregatedSuggestions.add(s));
          types.push(responseObj.type);
        } catch (err) {
          console.error('Error processing sub-message:', err);
          aggregatedTexts.push("Sorry, I couldn't process that part: " + sub);
        }
      }

      return {
        response: { text: aggregatedTexts.join('\n\n') },
        type: 'multi',
        suggestions: Array.from(aggregatedSuggestions)
      };
    }

    // Early exit: Check for suggestion button queries FIRST (exact matches)
    const lowerMessage = message.toLowerCase();
    const exactSuggestions = [
      'get property valuation',
      'cma analysis',
      'investment advice',
      'learn real estate terms'
    ];
    
    if (exactSuggestions.includes(lowerMessage)) {
      const suggestionResponse = this.handleSuggestionQuery(message);
      
      this.context.currentConversation.push({
        user: message,
        bot: suggestionResponse,
        type: 'suggestion_query',
        timestamp: new Date().toISOString(),
        source: 'suggestion_handler'
      });
      
      return {
        response: suggestionResponse,
        type: 'suggestion_query',
        suggestions: this.getSuggestions('suggestion_query', message, suggestionResponse)
      };
    }

    // Step 1: Try existing specialized handlers first (INSTANT RESPONSE)
    const messageType = this.classifyMessage(message);
    
    try {
      // Generate response using existing model/logic
      const existingResponse = await this.generateResponse(message, messageType);
      
      // Check if we got a meaningful response from existing system
      const isValidResponse = this.isValidExistingResponse(existingResponse, messageType);
      
      if (isValidResponse) {
        console.log('✅ Using existing model response (INSTANT)');
        
        // Add to conversation history
        this.context.currentConversation.push({
          user: message,
          bot: existingResponse,
          type: messageType,
          timestamp: new Date().toISOString(),
          source: 'existing_model'
        });
        
        return {
          response: existingResponse,
          type: messageType,
          suggestions: this.getSuggestions(messageType, message, existingResponse)
        };
      }
    } catch (error) {
      console.error('Existing model error:', error);
    }
    
    // Step 2: If existing model doesn't have data, use Gemini AI instantly
    console.log('🚀 Existing model lacks specific data, using Gemini AI for instant response...');
    
    try {
      const geminiResponse = await this.geminiService.processMessage(message);
      
      // Add to conversation history
      this.context.currentConversation.push({
        user: message,
        bot: geminiResponse.response,
        type: geminiResponse.type,
        timestamp: new Date().toISOString(),
        source: 'gemini_ai'
      });
      
      return {
        response: geminiResponse.response,
        type: geminiResponse.type,
        suggestions: geminiResponse.suggestions
      };
      
    } catch (error) {
      console.error('Gemini AI Error:', error);
      
      // Step 3: Final fallback to basic existing response
      const fallbackResponse = this.getFinalFallbackResponse(message, messageType);
      
      this.context.currentConversation.push({
        user: message,
        bot: fallbackResponse,
        type: 'fallback_response',
        timestamp: new Date().toISOString(),
        source: 'fallback'
      });

      return {
        response: fallbackResponse,
        type: 'fallback_response',
        suggestions: this.getSuggestions('general_assistance', message, fallbackResponse)
      };
    }
  }

  // Classify the type of message
  classifyMessage(message) {
    const lowerMessage = message.toLowerCase();
    
    // Real Estate Features
    if (this.isRealEstateFeature(lowerMessage)) {
      return 'real_estate_feature';
    }
    
    // General Real Estate Info
    if (this.isRealEstateInfo(lowerMessage)) {
      return 'real_estate_info';
    }
    
    // Casual/Personal
    if (this.isCasualMessage(lowerMessage)) {
      return 'casual';
    }

    // Default to real estate assistance
    return 'general_assistance';
  }

  isRealEstateFeature(message) {
    const featureKeywords = [
      'cma', 'comparative market analysis', 'price estimate', 'valuation', 'value',
      'forecast', 'forecasting', 'investment', 'advice', 'property report',
      'market analysis', 'property value', 'estimate price', 'price prediction',
      'bhk', 'sqft', 'square feet', 'bedrooms', 'bathrooms', 'apartment', 'villa',
      'independent house', 'furnished', 'parking', 'security', 'schools', 'hospitals',
      'best areas', 'investment opportunities', 'portfolio', 'budget', 'roi', 'returns',
      'where to invest', 'smart investment', 'opportunities', 'market timing',
      'diversification', 'risk tolerance', 'emerging markets', 'growth potential'
    ];
    
    return featureKeywords.some(keyword => message.includes(keyword));
  }

  isRealEstateInfo(message) {
    const infoKeywords = [
      'escrow', 'hoa', 'mortgage', 'buying', 'selling', 'process',
      'documents', 'market tips', 'real estate terms', 'closing',
      'inspection', 'appraisal', 'title', 'deed', 'listing'
    ];
    
    return infoKeywords.some(keyword => message.includes(keyword));
  }

  isCasualMessage(message) {
    const casualKeywords = [
      'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening',
      'how are you', 'how\'s your day', 'weather', 'fun fact', 'tell me',
      'thanks', 'thank you', 'goodbye', 'bye', 'what\'s up'
    ];
    
    return casualKeywords.some(keyword => message.includes(keyword));
  }

  // Generate appropriate response based on message type
  async generateResponse(message, type) {
    switch (type) {
      case 'real_estate_feature':
        return this.handleRealEstateFeature(message);
      
      case 'real_estate_info':
        return this.handleRealEstateInfo(message);
      
      case 'casual':
        return this.handleCasualMessage(message);
      
      default:
        return this.handleGeneralAssistance(message);
    }
  }

  handleRealEstateFeature(message) {
    const lowerMessage = message.toLowerCase();

    // Handle suggestion-based queries first
    if (this.isSuggestionQuery(lowerMessage)) {
      return this.handleSuggestionQuery(message);
    }

    // Try to extract property data from the message
    const propertyData = this.extractPropertyData(message);
    
    // If we have enough data, provide instant valuation
    if (propertyData && this.hasMinimumDataForValuation(propertyData)) {
      return this.provideInstantValuation(propertyData, message);
    }
    
    // If we have partial data, provide rough estimate with standard sizes
    if (propertyData && this.hasPartialDataForEstimate(propertyData)) {
      return this.provideRoughEstimate(propertyData, message);
    }

    // CMA requests
    if (lowerMessage.includes('cma') || lowerMessage.includes('comparative market analysis')) {
      if (propertyData && propertyData.city) {
        const cmaReport = this.modelService.generateCMAReport(propertyData);
        if (cmaReport.error) {
          return {
            text: `I'd be happy to help with a CMA for ${propertyData.city}! However, I need a bit more information to provide accurate analysis. Please provide:

• Property type (Apartment/Villa/Independent House)
• Number of BHK
• Size in square feet

Once I have these details, I can generate a comprehensive CMA report with market comparisons and pricing insights.`,
            action: 'request_more_data'
          };
        }
        return this.formatCMAResponse(cmaReport);
      }
      return {
        text: "I'd be happy to help you with a Comparative Market Analysis! To provide the most accurate CMA report, I'll need some details about the property. Could you please provide:\n\n• Property address or location\n• Property type (Apartment/Villa/Independent House)\n• Number of BHK\n• Square footage (if known)\n\nOnce I have these details, I can generate a comprehensive CMA report with AI-powered insights and future value predictions.",
        action: 'redirect_cma'
      };
    }

    // Price estimation
    if (lowerMessage.includes('price') || lowerMessage.includes('valuation') || lowerMessage.includes('value')) {
      if (propertyData && this.hasMinimumDataForValuation(propertyData)) {
        const valuation = this.modelService.estimatePropertyValue(propertyData);
        if (valuation.error) {
          return {
            text: `I can help estimate the property value in ${propertyData.city}! To provide the most accurate valuation, please specify:\n\n• Property type (Apartment/Villa/Independent House)\n• Number of BHK\n• Size in square feet\n\nExample: "What's the value of a 3 BHK apartment of 1200 sqft in Mumbai?"`,
            action: 'request_valuation_data'
          };
        }
        return this.formatValuationResponse(valuation, propertyData);
      }

      if (propertyData && this.hasPartialDataForEstimate(propertyData)) {
        return this.provideRoughEstimate(propertyData, message);
      }

      return {
        text: "I can help you get an accurate AI-powered property valuation! Our system uses advanced machine learning models trained on comprehensive market data.\n\nTo get started, please provide:\n\n• City/Location\n• Property type (Apartment/Villa/Independent House)\n• Number of BHK\n• Size in square feet\n\nExample: \"What's the price of a 2 BHK apartment of 900 sqft in Bangalore?\"",
        action: 'redirect_valuation'
      };
    }

    // Smart Investment Bot - Best areas and opportunities
    if (lowerMessage.includes('best areas') || lowerMessage.includes('where to invest') || 
        lowerMessage.includes('investment opportunities') || lowerMessage.includes('smart investment')) {
      const budget = this.extractBudget(message);
      if (budget) {
        const investmentType = this.extractInvestmentType(message);
        const recommendations = this.modelService.getBestInvestmentAreas(budget, investmentType);
        return this.formatSmartInvestmentResponse(recommendations);
      }
      return {
        text: "🧠 **Smart Investment Bot** - Let me help you find the best investment opportunities!\n\nTo provide personalized recommendations, please tell me:\n\n💰 **Your Budget**: How much are you looking to invest? (in Lakhs)\n🎯 **Investment Goal**: \n• Capital appreciation (long-term growth)\n• Rental income (steady returns)\n• Balanced approach\n\n**Example queries:**\n• \"Best areas to invest 100 lakhs for capital appreciation\"\n• \"Where should I invest 50 lakhs for rental income?\"\n• \"Investment opportunities within 75 lakhs budget\"",
        action: 'request_investment_details'
      };
    }

    // Portfolio suggestions
    if (lowerMessage.includes('portfolio') || lowerMessage.includes('diversification')) {
      const budget = this.extractBudget(message);
      const riskTolerance = this.extractRiskTolerance(message);
      if (budget) {
        const portfolio = this.modelService.generatePortfolioSuggestions(budget, riskTolerance);
        return this.formatPortfolioResponse(portfolio);
      }
      return {
        text: "📊 **Portfolio Diversification Advisory**\n\nI can create a diversified real estate portfolio tailored to your needs!\n\n**Please provide:**\n\n💰 **Total Budget**: Your investment capital (in Lakhs)\n🎯 **Risk Tolerance**: \n• Low (stable, established areas)\n• Medium (balanced growth potential)\n• High (aggressive growth, emerging markets)\n\n**Example:**\n\"Create a diversified portfolio for 200 lakhs with medium risk tolerance\"",
        action: 'request_portfolio_details'
      };
    }

    // Market opportunities and timing
    if (lowerMessage.includes('market opportunities') || lowerMessage.includes('market timing') || 
        lowerMessage.includes('emerging markets')) {
      const opportunities = this.modelService.getMarketOpportunityAlerts();
      return this.formatMarketOpportunitiesResponse(opportunities);
    }

    // Investment by property type
    if (lowerMessage.includes('apartment') || lowerMessage.includes('villa') || 
        lowerMessage.includes('independent house')) {
      const budget = this.extractBudget(message);
      if (budget) {
        const opportunities = this.modelService.getInvestmentOpportunitiesByType(budget);
        return this.formatPropertyTypeInvestmentResponse(opportunities, budget);
      }
    }

    // Investment advice
    if (lowerMessage.includes('investment')) {
      if (propertyData && this.hasMinimumDataForValuation(propertyData)) {
        const investmentAnalysis = this.modelService.analyzeInvestmentPotential(propertyData);
        return this.formatInvestmentResponse(investmentAnalysis, propertyData);
      }
      return {
        text: "🧠 **Smart Investment Bot** is here to help!\n\nI can assist you with:\n\n📍 **Best Investment Areas** - Top cities and localities\n📈 **Investment Opportunities** - By property type and budget\n📊 **Portfolio Suggestions** - Diversified investment strategies\n🕰️ **Market Timing** - Current opportunities and trends\n📉 **Property Analysis** - Specific property investment potential\n\n**Try asking:**\n• \"Best areas to invest 100 lakhs\"\n• \"Investment opportunities within my budget\"\n• \"Current market opportunities\"\n• \"Should I invest in [specific property]?\"",
        action: 'show_investment_options'
      };
    }

    // Property reports
    if (lowerMessage.includes('report')) {
      return {
        text: "I can help you generate comprehensive property reports! Our platform offers several types of reports:\n\n• **CMA Reports** - Comparative market analysis with pricing insights\n• **Valuation Reports** - Detailed property value assessment\n• **Market Reports** - Area trends and forecasts\n• **Investment Reports** - ROI and risk analysis\n\nWhich type of report would you like to generate?",
        action: 'show_options'
      };
    }

    return {
      text: "I'm here to help with all your real estate needs! I can assist you with property valuations, CMA analysis, investment advice, and market insights.\n\nTry asking me something like:\n\n• \"What's the price of a 2 BHK apartment in Mumbai?\"\n• \"Generate CMA report for 3 BHK villa in Bangalore\"\n• \"Should I invest in property in Delhi?\"\n\nWhat can I help you with today?",
      action: 'show_options'
    };
  }

  handleRealEstateInfo(message) {
    const lowerMessage = message.toLowerCase();

    // Define real estate terms and explanations
    const realEstateTerms = {
      'escrow': "**Escrow** is a neutral third-party service that holds funds and documents during a real estate transaction. The escrow agent ensures all conditions of the sale are met before releasing funds and transferring ownership. This protects both buyers and sellers by ensuring neither party can back out unfairly once conditions are met.",
      
      'hoa': "**HOA (Homeowners Association)** is an organization that manages and maintains common areas in residential communities. HOA fees cover services like landscaping, security, amenities (pools, gyms), and building maintenance. Rules and regulations are enforced to maintain property values and community standards.",
      
      'mortgage': "A **mortgage** is a loan used to purchase real estate, where the property serves as collateral. Key components include principal (loan amount), interest rate, loan term (usually 15-30 years), and monthly payments. Types include fixed-rate, adjustable-rate (ARM), FHA, VA, and conventional loans.",
      
      'closing': "**Closing** is the final step in a real estate transaction where ownership officially transfers from seller to buyer. It involves signing documents, transferring funds, recording the deed, and receiving keys. Closing costs typically range from 2-5% of the purchase price.",
      
      'appraisal': "An **appraisal** is a professional assessment of a property's market value conducted by a licensed appraiser. Lenders require appraisals to ensure the property is worth the loan amount. Appraisers consider recent comparable sales, property condition, location, and market trends."
    };

    // Check for specific terms
    for (const [term, definition] of Object.entries(realEstateTerms)) {
      if (lowerMessage.includes(term)) {
        return {
          text: definition + "\n\nWould you like to know about any other real estate terms or processes?",
          action: 'continue_conversation'
        };
      }
    }

    // Process-related questions
    if (lowerMessage.includes('buying process') || lowerMessage.includes('how to buy')) {
      return {
        text: "Here's the typical **home buying process**:\n\n1. **Get Pre-approved** - Determine your budget with lender pre-approval\n2. **Find a Realtor** - Work with an experienced buyer's agent\n3. **Search Properties** - Use our AI valuation tools to assess options\n4. **Make an Offer** - Submit competitive offers based on market analysis\n5. **Home Inspection** - Thoroughly inspect the property\n6. **Finalize Financing** - Complete mortgage application process\n7. **Closing** - Sign documents and receive keys\n\nI can help you with property valuations and market analysis during your search!",
        action: 'offer_tools'
      };
    }

    if (lowerMessage.includes('selling process') || lowerMessage.includes('how to sell')) {
      return {
        text: "Here's the **home selling process**:\n\n1. **Determine Market Value** - Use our AI valuation tools for accurate pricing\n2. **Prepare Your Home** - Stage and make necessary repairs\n3. **Choose a Realtor** - Find an experienced listing agent\n4. **Market the Property** - Professional photos, online listings, showings\n5. **Review Offers** - Evaluate and negotiate offers\n6. **Accept Offer** - Sign purchase agreement\n7. **Closing** - Complete the sale and transfer ownership\n\nWant me to help you determine your home's current market value?",
        action: 'redirect_valuation'
      };
    }

    return {
      text: "I'm here to help explain real estate terms and processes! I can provide information about escrow, HOAs, mortgages, the buying/selling process, and much more. What specific real estate topic would you like to learn about?",
      action: 'continue_conversation'
    };
  }

  handleCasualMessage(message) {
    const lowerMessage = message.toLowerCase();

    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return {
        text: "Hello! 👋 I'm your AI real estate assistant, here to help you with property valuations, market analysis, investment advice, and any real estate questions you might have. How can I assist you today?",
        action: 'show_welcome_options'
      };
    }

    // How are you / How's your day
    if (lowerMessage.includes('how are you') || lowerMessage.includes('how\'s your day')) {
      return {
        text: "I'm doing great, thank you for asking! 😊 I'm here and ready to help you with all your real estate needs. Whether you're looking to buy, sell, invest, or just learn more about the market, I'm here to assist. What brings you here today?",
        action: 'continue_conversation'
      };
    }

    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return {
        text: "You're very welcome! 😊 I'm always happy to help. If you have any more real estate questions or need assistance with property valuations, market analysis, or anything else, just let me know!",
        action: 'continue_conversation'
      };
    }

    // Fun facts
    if (lowerMessage.includes('fun fact') || lowerMessage.includes('tell me something interesting')) {
      const funFacts = [
        "🏠 Did you know? The concept of property taxes dates back to ancient Rome, where citizens paid taxes based on property ownership to fund public services!",
        "📈 Here's interesting: Properties located near good schools typically have 20-30% higher values than similar homes in other areas.",
        "🌟 Fun fact: The word 'mortgage' comes from French and literally means 'death pledge' - because the debt dies when the loan is paid off!",
        "🏘️ Surprising stat: The average American moves 11.7 times during their lifetime, making real estate a constantly evolving market!",
        "💡 Cool insight: Properties with smart home features sell 3.7% faster than those without, showing how technology impacts real estate values!"
      ];
      
      const randomFact = funFacts[Math.floor(Math.random() * funFacts.length)];
      return {
        text: randomFact + "\n\nSpeaking of real estate, is there anything specific about the market or properties you'd like to know about?",
        action: 'continue_conversation'
      };
    }

    // Weather (redirect to real estate context)
    if (lowerMessage.includes('weather')) {
      return {
        text: "I don't have access to current weather data, but I know that weather and climate definitely impact real estate values! Properties in areas with mild climates, low natural disaster risks, and year-round appeal often command higher prices. \n\nAre you considering relocating or investing in a different climate zone? I can help analyze market trends for different regions!",
        action: 'continue_conversation'
      };
    }

    // Goodbye
    if (lowerMessage.includes('goodbye') || lowerMessage.includes('bye')) {
      return {
        text: "Goodbye! 👋 It was great chatting with you. Remember, I'm always here whenever you need help with real estate valuations, market analysis, or any property-related questions. Have a wonderful day!",
        action: 'end_conversation'
      };
    }

    // General friendly response
    return {
      text: "That's nice to chat about! 😊 While I love friendly conversation, I'm especially excited to help you with real estate matters. Whether you're curious about property values, market trends, or thinking about buying or selling, I've got you covered. What can I help you with today?",
      action: 'redirect_real_estate'
    };
  }

  handleGeneralAssistance(message) {
    return {
      text: "I'm your AI real estate assistant, and I'm here to help you with:\n\n🏠 **Property Valuations** - Get accurate AI-powered estimates\n📊 **CMA Analysis** - Comparative market analysis and reports\n📈 **Investment Advice** - Market trends and ROI insights\n💡 **Real Estate Education** - Terms, processes, and tips\n💬 **Friendly Chat** - I'm always happy to have a conversation!\n\nWhat would you like to explore today?",
      action: 'show_main_menu'
    };
  }

  // Get relevant suggestions based on conversation context
  getSuggestions(messageType, lastMessage = '', lastResponse = null) {
    const lowerMessage = lastMessage.toLowerCase();
    
    // Extract context from the last message
    const hasCity = this.extractPropertyData(lastMessage)?.city;
    const hasBudget = this.extractBudget(lastMessage);
    const isInvestmentQuery = lowerMessage.includes('invest') || lowerMessage.includes('portfolio') || lowerMessage.includes('opportunities');
    const isValuationQuery = lowerMessage.includes('price') || lowerMessage.includes('value') || lowerMessage.includes('cost');
    const isPropertySpecific = lowerMessage.includes('bhk') || lowerMessage.includes('apartment') || lowerMessage.includes('villa');
    
    // Context-aware suggestions based on what user just asked
    if (hasCity && isPropertySpecific) {
      return [
        `Get exact size for precise ${hasCity} pricing`,
        `Compare ${hasCity} with other cities`,
        `Investment potential in ${hasCity}`,
        `Market trends in ${hasCity}`,
        `Best areas in ${hasCity} to invest`,
        "Generate detailed CMA report"
      ];
    }
    
    if (isInvestmentQuery && hasBudget) {
      return [
        "Show portfolio diversification options",
        "Compare with other budget ranges",
        "Current market opportunities",
        "Risk assessment for this budget",
        "Best property types to consider",
        "Market timing advice"
      ];
    }
    
    if (isInvestmentQuery && !hasBudget) {
      return [
        "Best areas to invest 50 lakhs",
        "Best areas to invest 100 lakhs",
        "Investment opportunities 200 lakhs",
        "Portfolio for 1 crore budget",
        "Current market opportunities",
        "Investment risk analysis"
      ];
    }
    
    if (isValuationQuery && hasCity) {
      return [
        `More ${hasCity} property options`,
        `${hasCity} market trends`,
        `Investment opportunities in ${hasCity}`,
        "Compare with other cities",
        "Generate detailed CMA report",
        "Property condition impact on price"
      ];
    }
    
    if (lastResponse?.action === 'rough_estimate_provided') {
      return [
        "Provide exact square footage for accurate price",
        "Compare with similar properties",
        "Investment analysis for this property",
        "Market trends in this area",
        "Financing options and EMI calculator",
        "Property inspection checklist"
      ];
    }
    
    // Default suggestions based on message type
    switch (messageType) {
      case 'real_estate_feature':
        return [
          "Best areas to invest 100 lakhs",
          "Property prices in Mumbai", 
          "Investment opportunities within budget",
          "Current market opportunities",
          "Portfolio diversification advice",
          "Generate CMA report"
        ];
      
      case 'real_estate_info':
        return [
          "Explain home buying process",
          "What are closing costs?",
          "Mortgage types explained",
          "Property investment basics",
          "Real estate legal requirements",
          "Tax implications of property purchase"
        ];
      
      case 'casual':
        return [
          "Where should I invest 100 lakhs?",
          "Best investment cities in India",
          "Current real estate market trends",
          "Property investment for beginners",
          "Real estate vs other investments",
          "Tell me a real estate fun fact"
        ];
      
      default:
        return [
          "Best areas to invest in real estate",
          "Property price calculator",
          "Smart investment opportunities", 
          "Portfolio diversification guide",
          "Market timing for property purchase",
          "Real estate investment tips"
        ];
    }
  }

  // Sync conversation with Gemini service
  syncConversationWithGemini() {
    // Sync our conversation history with Gemini service
    this.geminiService.context.currentConversation = [...this.context.currentConversation];
  }
  
  // Set user preferences for both services
  setUserPreferences(preferences) {
    this.context.userPreferences = { ...this.context.userPreferences, ...preferences };
    this.geminiService.setUserPreferences(preferences);
  }
  
  // Get user preferences
  getUserPreferences() {
    return this.context.userPreferences;
  }
  
  // Clear conversation history for both services
  clearConversation() {
    this.context.currentConversation = [];
    this.geminiService.clearConversation();
  }

  // Get conversation history
  getConversationHistory() {
    return this.context.currentConversation;
  }
  
  // Check if Gemini service is available
  isGeminiAvailable() {
    return this.geminiService && typeof this.geminiService.processMessage === 'function';
  }
  
  // Get service status
  getServiceStatus() {
    return {
      primaryModel: 'existing_model', // Always prioritize existing model first
      existingModelAvailable: true, // Always available
      geminiAvailable: this.isGeminiAvailable(), // Secondary fallback
      finalFallbackAvailable: true, // Always available
      conversationLength: this.context.currentConversation.length,
      userPreferences: Object.keys(this.context.userPreferences).length > 0,
      processingFlow: [
        '1. Try existing model/handlers (INSTANT)',
        '2. If no specific data found, try Gemini AI',
        '3. Final contextual fallback if both fail'
      ]
    };
  }
  
  // Process message with detailed logging (for debugging)
  async processMessageWithLogging(message) {
    console.log('🤖 ChatBot Processing:', {
      message,
      timestamp: new Date().toISOString(),
      serviceStatus: this.getServiceStatus()
    });
    
    const result = await this.processMessage(message);
    
    console.log('🤖 ChatBot Response:', {
      responseType: result.type,
      responseLength: result.response.text?.length || 0,
      suggestionsCount: result.suggestions?.length || 0,
      source: result.response.source || 'unknown'
    });
    
    return result;
  }
  
  // Check if existing model response is valid and meaningful
  isValidExistingResponse(response, messageType) {
    if (!response || !response.text) {
      return false;
    }
    
    const responseText = response.text.toLowerCase();
    
    // Comprehensive check for responses that indicate missing data
    const missingDataIndicators = [
      // Generic fallback responses
      'i\'m here to help with all your real estate needs',
      'what can i help you with today',
      'i\'m your ai real estate assistant',
      'try asking me something like',
      'what would you like to explore today',
      
      // Data request responses (indicates model lacks specific info)
      'to get started, please provide',
      'please provide',
      'i need some details',
      'could you please provide',
      'to provide the most accurate',
      'i\'ll need some details',
      'please specify',
      'example:', // When it gives examples instead of actual data
      'please tell me',
      'which type of',
      
      // Property-specific missing data indicators
      'please provide complete property details',
      'i need a bit more information',
      'could you please specify',
      'to provide accurate analysis',
      'for precise valuations',
      
      // Educational fallbacks when specific data isn't available
      'here are some things you can ask',
      'what specific',
      'try asking',
      'would you like to know about',
      
      // Investment query fallbacks
      'tell me your budget',
      'what\'s your investment goal',
      'please provide your budget',
      
      // Error or unavailable data responses
      'i don\'t have access to',
      'data not available',
      'information not found',
      'unable to find',
      'no data available',
      
      // Location-specific missing data
      'city/location',
      'property address or location',
      'which city are you interested in'
    ];
    
    // Check if response contains missing data indicators
    const hasMissingDataIndicators = missingDataIndicators.some(indicator => 
      responseText.includes(indicator)
    );
    
    if (hasMissingDataIndicators) {
      console.log('🔍 Existing model lacks specific data - detected missing data indicators');
      return false;
    }
    
    // Check for responses that are too short/generic for real estate queries
    if (messageType === 'real_estate_feature' && response.text.length < 150) {
      console.log('🔍 Response too short for real estate query - may lack specific data');
      return false;
    }
    
    // Check for property-specific queries
    const userMessage = this.context.currentConversation.length > 0 ? 
                       this.context.currentConversation[this.context.currentConversation.length - 1]?.user || '' : '';
    
    if (userMessage) {
      const userLower = userMessage.toLowerCase();
      
      // If user asked about specific city/property and response is asking for more details
      const askedAboutSpecificProperty = userLower.includes('bhk') && userLower.includes('sqft') && 
                                        (userLower.includes('mumbai') || userLower.includes('delhi') || 
                                         userLower.includes('bangalore') || userLower.includes('gurugram') ||
                                         userLower.includes('gurgaon') || userLower.includes('noida') ||
                                         userLower.includes('pune') || userLower.includes('hyderabad'));
      
      if (askedAboutSpecificProperty && (responseText.includes('please provide') || responseText.includes('need more information'))) {
        console.log('🔍 User provided specific property details but model asking for more - missing city data');
        return false;
      }
      
      // If user asked about investment in specific budget and got generic response
      const askedAboutInvestment = (userLower.includes('invest') || userLower.includes('buy')) && 
                                  (userLower.includes('lakh') || userLower.includes('crore'));
      
      if (askedAboutInvestment && responseText.includes('tell me your budget')) {
        console.log('🔍 User provided budget but model asking for budget - missing investment data');
        return false;
      }
    }
    
    // Response is valid if it doesn't contain missing data indicators
    console.log('✅ Existing model has valid specific data');
    return true;
  }
  
  // Final fallback response when both existing model and Gemini fail
  getFinalFallbackResponse(message, messageType) {
    const lowerMessage = message.toLowerCase();
    
    // Try to extract some context for a better response
    const propertyData = this.extractPropertyData(message);
    const budget = this.extractBudget(message);
    
    if (propertyData && propertyData.city) {
      return {
        text: `I understand you're asking about ${propertyData.city} real estate. While I'm experiencing some technical difficulties with my advanced AI systems, I can still help you with:\n\n🏠 Property valuations and estimates\n📊 Market analysis and trends\n💰 Investment opportunities\n📈 CMA reports\n\nPlease try asking me again in a moment, or rephrase your question with specific details like property type, BHK, and size for better assistance.`,
        action: 'technical_difficulty_with_context'
      };
    }
    
    if (budget) {
      return {
        text: `I see you have a budget of ₹${budget} lakhs for real estate investment. While I'm experiencing some connectivity issues with my AI services, I can still provide basic guidance:\n\n💡 **General Investment Tips for ₹${budget} Lakhs:**\n• Consider Tier-2 cities for better value\n• Look for properties near IT corridors\n• Check for upcoming metro connectivity\n• Consider both rental yield and appreciation\n\nPlease try again in a moment for detailed AI-powered recommendations!`,
        action: 'budget_context_fallback'
      };
    }
    
    if (lowerMessage.includes('invest')) {
      return {
        text: `I understand you're looking for investment advice. I'm currently experiencing some technical difficulties with my advanced AI systems, but I'm still here to help!\n\n🏙️ **Quick Investment Insights:**\n• Mumbai, Delhi, Bangalore - Premium markets\n• Hyderabad, Chennai, Pune - Growth markets\n• Consider budget, location, and growth potential\n\nPlease try your question again in a moment for personalized AI-powered investment recommendations!`,
        action: 'investment_fallback'
      };
    }
    
    if (lowerMessage.includes('price') || lowerMessage.includes('value')) {
      return {
        text: `I can help with property valuations! I'm currently experiencing some connectivity issues with my AI services, but I can still assist you.\n\n📊 **For Accurate Valuations, Please Provide:**\n• City/Location\n• Property type (Apartment/Villa/House)\n• Number of BHK\n• Size in square feet\n\nTry asking again in a moment with these details for AI-powered price estimates!`,
        action: 'valuation_fallback'
      };
    }
    
    // Default fallback
    return {
      text: `I apologize, but I'm experiencing some temporary connectivity issues with my advanced AI systems. However, I'm still here to help you with real estate queries!\n\n🏠 **I can assist with:**\n• Property valuations and price estimates\n• Investment opportunities and recommendations\n• Market analysis and trends\n• Real estate education and guidance\n\nPlease try asking your question again in a moment, or contact support if the issue persists.`,
      action: 'general_technical_fallback'
    };
  }

  // Extract budget from message (expects numbers followed by lakh(s) or cr/crore)
  extractBudget(message) {
    const lower = message.toLowerCase();
    // Match patterns like: 50 lakhs, 75 lakh, 1 crore, 2 cr
    const croreMatch = lower.match(/(\d+(?:\.\d+)?)\s*(cr|crore)s?/);
    const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*lakh(s)?/);
    const numericMatch = lower.match(/budget\s*(\d+(?:\.\d+)?)/);

    if (croreMatch) {
      const crores = parseFloat(croreMatch[1]);
      return Math.round(crores * 100); // Convert crores to lakhs
    }
    if (lakhMatch) {
      return Math.round(parseFloat(lakhMatch[1]));
    }
    if (numericMatch) {
      return Math.round(parseFloat(numericMatch[1])); // Assume lakhs
    }
    return null;
  }

  // Extract investment type intent
  extractInvestmentType(message) {
    const lower = message.toLowerCase();
    if (lower.includes('rental') || lower.includes('rent')) return 'rental_income';
    if (lower.includes('appreciation') || lower.includes('growth') || lower.includes('long-term')) return 'capital_appreciation';
    if (lower.includes('balanced') || lower.includes('both')) return 'balanced';
    return 'capital_appreciation';
  }

  // Extract risk tolerance
  extractRiskTolerance(message) {
    const lower = message.toLowerCase();
    if (lower.includes('low')) return 'low';
    if (lower.includes('high')) return 'high';
    return 'medium';
  }

  // Format Smart Investment recommendations
  formatSmartInvestmentResponse(rec) {
    let response = `🧠 Smart Investment Recommendations\n\n`;
    response += `🎯 Strategy: ${rec.investmentType.replace('_', ' ')}\n`;
    response += `💰 Budget: ₹${rec.budget} Lakhs\n\n`;

    response += `🏙️ Top Areas:\n`;
    rec.recommendedAreas.forEach((area, idx) => {
      response += `${idx + 1}. ${area.city} — Score: ${area.overallScore}/100, Avg Price: ₹${area.avgPropertyPrice} L, Rental Yield: ${area.rentalYield}%\n`;
    });

    if (rec.alternativeAreas.length > 0) {
      response += `\n✨ Alternatives:\n`;
      rec.alternativeAreas.forEach(area => {
        response += `• ${area.city} — Score: ${area.overallScore}/100\n`;
      });
    }

    if (rec.analysis.bestValue) {
      response += `\n🏆 Best Value: ${rec.analysis.bestValue.city} (Score: ${rec.analysis.bestValue.overallScore})\n`;
    }
    if (rec.analysis.highestGrowth) {
      response += `🚀 Highest Growth: ${rec.analysis.highestGrowth.city} (Growth Score: ${rec.analysis.highestGrowth.growthScore})\n`;
    }
    if (rec.analysis.bestRental) {
      response += `🏠 Best Rental Yield: ${rec.analysis.bestRental.city} (${rec.analysis.bestRental.rentalYield}%)\n`;
    }

    response += `\n📈 Market Trends:\n`;
    rec.analysis.marketTrends.forEach(t => {
      response += `• ${t}\n`;
    });

    response += `\nNeed a diversified portfolio plan? Tell me your total budget and risk tolerance.`;

    return {
      text: response,
      action: 'investment_recommendations'
    };
  }

  // Format portfolio response
  formatPortfolioResponse(portfolio) {
    let response = `📊 Diversified Real Estate Portfolio\n\n`;
    response += `🎯 Risk Profile: ${portfolio.riskProfile}\n`;
    response += `💼 Allocation: Metro Stable ₹${portfolio.allocation.metroStable}L | Tier-2 Growth ₹${portfolio.allocation.tier2Growth}L | Emerging ₹${portfolio.allocation.emerging}L\n\n`;

    response += `🏠 Recommended Properties:\n`;
    portfolio.properties.forEach((p, idx) => {
      response += `${idx + 1}. ${p.city} — ${p.bhk} BHK ${p.propertyType}, ${p.size} sqft | Price: ₹${p.estimatedPrice}L | Score: ${p.investmentScore}/100 (Category: ${p.category})\n`;
    });

    response += `\n📈 Expected Returns: Appreciation ${portfolio.expectedReturns.annualAppreciation} | Rental ${portfolio.expectedReturns.rentalYield} | Total ${portfolio.expectedReturns.totalReturn}`;

    return {
      text: response,
      action: 'portfolio_suggestions'
    };
  }

  // Format market opportunities
  formatMarketOpportunitiesResponse(ops) {
    let response = `🕰️ Market Opportunities & Timing\n\n`;
    ops.currentOpportunities.forEach(op => {
      response += `• ${op.type}: ${op.cities.join(', ')} — ${op.opportunity} (${op.timeframe}, Risk: ${op.riskLevel})\n`;
    });

    response += `\n📊 Market Phase: ${ops.marketTiming.currentPhase}\n`;
    response += `💡 Recommendation: ${ops.marketTiming.recommendation}\n`;
    response += `🏦 Interest Rate Outlook: ${ops.marketTiming.interestRateOutlook}\n`;
    response += `⚖️ Demand-Supply: ${ops.marketTiming.demandSupplyBalance}`;

    return { text: response, action: 'market_opportunities' };
  }

  // Format property-type investment opportunities
  formatPropertyTypeInvestmentResponse(opportunities, budget) {
    let response = `🏙️ Investment Opportunities by Property Type (Budget: ₹${budget} Lakhs)\n\n`;
    const sections = [
      { key: 'apartments', label: 'Apartments' },
      { key: 'villas', label: 'Villas' },
      { key: 'independentHouses', label: 'Independent Houses' }
    ];

    sections.forEach(section => {
      const list = opportunities[section.key];
      if (list && list.length) {
        response += `🔹 ${section.label}:\n`;
        list.forEach(item => {
          response += `• ${item.city} — ${item.bhk} BHK ${item.propertyType}, ${item.size} sqft | ₹${item.estimatedPrice}L | Score: ${item.investmentScore}/100 | ROI: ${item.roi_potential}%\n`;
        });
        response += `\n`;
      }
    });

    response += `Need help choosing between these? I can tailor suggestions based on your goal (rental income vs capital appreciation).`;

    return { text: response, action: 'property_type_opportunities' };
  }

  // Provide city comparison
  provideCityComparison(city) {
    const cityMultiplier = this.modelService.getCityMultiplier(city);
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    // Get comparison cities based on multiplier range
    const allCities = Object.entries(this.modelService.cityMultipliers);
    const similarCities = allCities
      .filter(([name, mult]) => name !== cityName && Math.abs(mult - cityMultiplier) < 0.3)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    
    const betterCities = allCities
      .filter(([name, mult]) => mult > cityMultiplier)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    const cheaperCities = allCities
      .filter(([name, mult]) => mult < cityMultiplier)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    let response = `🏙️ **${cityName} vs Other Cities Comparison**\n\n`;
    response += `📊 **${cityName} Market Position:**\n`;
    response += `• Price Index: ${cityMultiplier}x (${cityMultiplier > 2.0 ? 'Premium Metro' : cityMultiplier > 1.5 ? 'Major City' : cityMultiplier > 1.2 ? 'Growing City' : 'Emerging Market'})\n`;
    response += `• Market Tier: ${cityMultiplier > 2.0 ? 'Tier 1' : cityMultiplier > 1.5 ? 'Tier 1.5' : 'Tier 2'}\n\n`;
    
    if (similarCities.length > 0) {
      response += `🔄 **Similar Market Cities:**\n`;
      similarCities.forEach(([name, mult]) => {
        response += `• ${name}: ${mult}x price index\n`;
      });
      response += `\n`;
    }
    
    if (betterCities.length > 0) {
      response += `🚀 **Higher Value Markets:**\n`;
      betterCities.forEach(([name, mult]) => {
        response += `• ${name}: ${mult}x (${Math.round((mult - cityMultiplier) * 100)}% higher)\n`;
      });
      response += `\n`;
    }
    
    if (cheaperCities.length > 0) {
      response += `💰 **More Affordable Options:**\n`;
      cheaperCities.forEach(([name, mult]) => {
        response += `• ${name}: ${mult}x (${Math.round((cityMultiplier - mult) * 100)}% cheaper)\n`;
      });
      response += `\n`;
    }
    
    response += `💡 **Investment Recommendation:**\n`;
    if (cityMultiplier > 2.0) {
      response += `${cityName} is a premium market with stable appreciation. Consider for long-term capital growth.`;
    } else if (cityMultiplier > 1.5) {
      response += `${cityName} offers good balance of growth and affordability. Suitable for balanced investment strategy.`;
    } else {
      response += `${cityName} has high growth potential as an emerging market. Great for aggressive investment strategies.`;
    }
    
    return {
      text: response,
      action: 'city_comparison_provided'
    };
  }

  // Provide market trends for a city
  provideMarketTrends(city) {
    const cityMultiplier = this.modelService.getCityMultiplier(city);
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    let response = `📈 **Market Trends for ${cityName}**\n\n`;
    
    // Market phase
    let phase, growth, trend;
    if (cityMultiplier > 2.5) {
      phase = 'Mature Premium Market';
      growth = '6-10%';
      trend = 'Steady appreciation with stability';
    } else if (cityMultiplier > 2.0) {
      phase = 'Established Metro Market';
      growth = '8-12%';
      trend = 'Consistent growth with good liquidity';
    } else if (cityMultiplier > 1.5) {
      phase = 'Growing Tier-2 Market';
      growth = '10-15%';
      trend = 'Rapid development and appreciation';
    } else {
      phase = 'Emerging Growth Market';
      growth = '12-18%';
      trend = 'High growth potential with infrastructure development';
    }
    
    response += `🎦 **Current Phase:** ${phase}\n`;
    response += `📈 **Expected Annual Growth:** ${growth}\n`;
    response += `🔄 **Market Trend:** ${trend}\n\n`;
    
    response += `🏠 **Property Type Performance:**\n`;
    response += `• Apartments: ${cityMultiplier > 2.0 ? 'High demand, premium pricing' : 'Growing demand, good value'}\n`;
    response += `• Villas: ${cityMultiplier > 1.8 ? 'Luxury segment, selective buyers' : 'Emerging luxury market'}\n`;
    response += `• Independent Houses: ${cityMultiplier > 1.5 ? 'Traditional preference, stable demand' : 'Popular choice, increasing prices'}\n\n`;
    
    response += `🏯 **Investment Outlook:**\n`;
    if (cityMultiplier > 2.0) {
      response += `• Best for: Long-term wealth preservation\n• Risk Level: Low\n• Liquidity: High`;
    } else if (cityMultiplier > 1.5) {
      response += `• Best for: Balanced growth and income\n• Risk Level: Medium\n• Liquidity: Good`;
    } else {
      response += `• Best for: High growth potential\n• Risk Level: Medium-High\n• Liquidity: Moderate`;
    }
    
    return {
      text: response,
      action: 'market_trends_provided'
    };
  }

  // Provide investment potential for a city
  provideInvestmentPotential(city) {
    const cityMultiplier = this.modelService.getCityMultiplier(city);
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    // Calculate investment score
    let investmentScore = 50;
    if (cityMultiplier > 2.5) investmentScore = 85;
    else if (cityMultiplier > 2.0) investmentScore = 90;
    else if (cityMultiplier > 1.5) investmentScore = 80;
    else if (cityMultiplier > 1.2) investmentScore = 75;
    else investmentScore = 65;
    
    let response = `📈 **Investment Potential: ${cityName}**\n\n`;
    response += `🏆 **Investment Score:** ${investmentScore}/100\n`;
    response += `📊 **Price Index:** ${cityMultiplier}x national average\n\n`;
    
    response += `✨ **Strengths:**\n`;
    if (cityMultiplier > 2.0) {
      response += `• Established market with proven track record\n• High liquidity and easy resale\n• Premium rental yields\n• Infrastructure and amenities well-developed\n`;
    } else if (cityMultiplier > 1.5) {
      response += `• Rapid infrastructure development\n• Growing employment opportunities\n• Balance of growth and affordability\n• Increasing connectivity\n`;
    } else {
      response += `• High growth potential\n• Affordable entry points\n• Government focus and investments\n• Emerging employment hubs\n`;
    }
    
    response += `\n⚠️ **Considerations:**\n`;
    if (cityMultiplier > 2.0) {
      response += `• Higher entry costs\n• Mature market with slower growth\n• Premium pricing may limit affordability\n`;
    } else {
      response += `• Market still developing\n• Infrastructure gaps may exist\n• Liquidity may be lower than metros\n`;
    }
    
    response += `\n💡 **Best For:**\n`;
    if (cityMultiplier > 2.0) {
      response += `• Wealth preservation and steady growth\n• High-net-worth investors\n• Premium rental income strategies`;
    } else if (cityMultiplier > 1.5) {
      response += `• Balanced growth and income\n• Medium to long-term investments\n• Diversified portfolio strategies`;
    } else {
      response += `• High growth seeking investors\n• Long-term wealth building\n• Early-stage market entry`;
    }
    
    return {
      text: response,
      action: 'investment_potential_provided'
    };
  }

  // Provide best areas within a city to invest
  provideBestAreasInCity(city) {
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    // Simulated best areas data (in real implementation, this would come from detailed locality data)
    const bestAreas = {
      'Mumbai': ['Bandra West', 'Powai', 'Andheri East', 'Thane West', 'Navi Mumbai'],
      'Delhi': ['Gurgaon', 'Noida', 'Dwarka', 'Rohini', 'Greater Kailash'],
      'Bangalore': ['Whitefield', 'Electronic City', 'HSR Layout', 'Koramangala', 'Indiranagar'],
      'Hyderabad': ['Gachibowli', 'Kondapur', 'Hitech City', 'Madhapur', 'Miyapur'],
      'Chennai': ['OMR', 'Velachery', 'Tambaram', 'Porur', 'Anna Nagar'],
      'Pune': ['Hinjewadi', 'Wakad', 'Baner', 'Kharadi', 'Hadapsar']
    };
    
    const areas = bestAreas[cityName] || ['City Center', 'IT Corridor', 'Suburban Areas', 'New Developments', 'Transportation Hubs'];
    
    let response = `🏙️ **Best Investment Areas in ${cityName}**\n\n`;
    
    response += `🏆 **Top Investment Localities:**\n`;
    areas.forEach((area, index) => {
      const score = 85 - (index * 3); // Decreasing scores
      const priceRange = index < 2 ? 'Premium' : index < 4 ? 'Mid-Range' : 'Affordable';
      response += `${index + 1}. **${area}** (Score: ${score}/100)\n   💰 ${priceRange} | 🚀 ${index < 2 ? 'High' : index < 4 ? 'Medium' : 'Good'} Growth Potential\n\n`;
    });
    
    response += `📈 **Investment Strategy by Area:**\n`;
    response += `• **Premium Areas**: Best for stable returns and liquidity\n`;
    response += `• **Mid-Range Areas**: Balanced growth and rental potential\n`;
    response += `• **Affordable Areas**: Higher appreciation potential\n\n`;
    
    response += `💡 **Quick Tips:**\n`;
    response += `• Consider proximity to IT hubs, metros, and schools\n`;
    response += `• Check upcoming infrastructure projects\n`;
    response += `• Evaluate rental demand in the area\n`;
    response += `\n🔍 Want detailed analysis for any specific area? Just ask!`;
    
    return {
      text: response,
      action: 'best_areas_provided'
    };
  }

  // Provide property prices in a city
  providePropertyPricesInCity(city) {
    const cityMultiplier = this.modelService.getCityMultiplier(city);
    const cityName = city.charAt(0).toUpperCase() + city.slice(1);
    
    let response = `💰 **Property Prices in ${cityName}**\n\n`;
    
    // Calculate approximate prices for different property types
    const basePrices = {
      'Apartment': {
        '1 BHK': Math.round(30 * cityMultiplier),
        '2 BHK': Math.round(50 * cityMultiplier),
        '3 BHK': Math.round(75 * cityMultiplier),
        '4 BHK': Math.round(120 * cityMultiplier)
      },
      'Villa': {
        '2 BHK': Math.round(80 * cityMultiplier),
        '3 BHK': Math.round(140 * cityMultiplier),
        '4 BHK': Math.round(220 * cityMultiplier),
        '5 BHK': Math.round(350 * cityMultiplier)
      },
      'Independent House': {
        '2 BHK': Math.round(60 * cityMultiplier),
        '3 BHK': Math.round(100 * cityMultiplier),
        '4 BHK': Math.round(160 * cityMultiplier),
        '5 BHK': Math.round(250 * cityMultiplier)
      }
    };
    
    Object.entries(basePrices).forEach(([propertyType, prices]) => {
      response += `🏠 **${propertyType} Prices:**\n`;
      Object.entries(prices).forEach(([bhk, price]) => {
        response += `• ${bhk}: ₹${price} - ₹${Math.round(price * 1.3)} Lakhs\n`;
      });
      response += `\n`;
    });
    
    response += `📈 **Price Trends:**\n`;
    response += `• Annual Appreciation: ${cityMultiplier > 2.0 ? '6-10%' : cityMultiplier > 1.5 ? '8-12%' : '10-15%'}\n`;
    response += `• Rental Yield: ${cityMultiplier > 2.0 ? '2.5-4%' : '3-5%'}\n`;
    response += `• Market Condition: ${cityMultiplier > 1.8 ? "Seller's Market" : 'Balanced Market'}\n\n`;
    
    response += `💡 **Note:** Prices vary significantly by locality, amenities, and property condition. \nFor precise valuations, please provide specific property details!`;
    
    return {
      text: response,
      action: 'property_prices_provided'
    };
  }

  // Extract property data from user message
  extractPropertyData(message) {
    const lowerMessage = message.toLowerCase();
    const propertyData = {};

    // Extract city
    const cities = [
      'mumbai', 'delhi', 'bangalore', 'hyderabad', 'chennai', 'pune', 'kolkata',
      'ahmedabad', 'jaipur', 'lucknow', 'kanpur', 'nagpur', 'indore', 'thane',
      'bhopal', 'visakhapatnam', 'pimpri', 'patna', 'vadodara', 'ghaziabad',
      'ludhiana', 'agra', 'nashik', 'faridabad', 'meerut', 'rajkot',
      'kalyan-dombivli', 'vasai-virar', 'varanasi', 'srinagar', 'aurangabad',
      'dhanbad', 'amritsar', 'navi mumbai', 'allahabad', 'ranchi', 'howrah',
      'coimbatore', 'jabalpur', 'gwalior', 'vijayawada'
    ];

    for (const city of cities) {
      if (lowerMessage.includes(city)) {
        propertyData.city = city.charAt(0).toUpperCase() + city.slice(1);
        break;
      }
    }

    // Extract property type
    if (lowerMessage.includes('apartment') || lowerMessage.includes('flat')) {
      propertyData.propertyType = 'Apartment';
    } else if (lowerMessage.includes('villa')) {
      propertyData.propertyType = 'Villa';
    } else if (lowerMessage.includes('independent house') || lowerMessage.includes('house')) {
      propertyData.propertyType = 'Independent House';
    }

    // Extract BHK
    const bhkMatches = lowerMessage.match(/(\d+)\s*bhk/);
    if (bhkMatches) {
      propertyData.bhk = parseInt(bhkMatches[1]);
    }

    // Extract size
    const sizeMatches = lowerMessage.match(/(\d+)\s*(sqft|sq ft|square feet|sqf)/);
    if (sizeMatches) {
      propertyData.sizeInSqft = parseInt(sizeMatches[1]);
    }

    // Extract age
    const ageMatches = lowerMessage.match(/(\d+)\s*(year|years)\s*(old|age)/);
    if (ageMatches) {
      propertyData.ageOfProperty = parseInt(ageMatches[1]);
    }

    // Extract furnished status
    if (lowerMessage.includes('furnished') && !lowerMessage.includes('unfurnished') && !lowerMessage.includes('semi')) {
      propertyData.furnishedStatus = 'Furnished';
    } else if (lowerMessage.includes('semi-furnished') || lowerMessage.includes('semi furnished')) {
      propertyData.furnishedStatus = 'Semi-Furnished';
    } else if (lowerMessage.includes('unfurnished')) {
      propertyData.furnishedStatus = 'Unfurnished';
    }

    // Extract parking and security
    if (lowerMessage.includes('parking')) {
      propertyData.parkingSpace = 'Yes';
    }
    if (lowerMessage.includes('security')) {
      propertyData.security = 'Yes';
    }

    // Extract floor information
    const floorMatches = lowerMessage.match(/(\d+)(st|nd|rd|th)\s*floor/);
    if (floorMatches) {
      propertyData.floor = parseInt(floorMatches[1]);
    }

    return Object.keys(propertyData).length > 0 ? propertyData : null;
  }

  // Check if we have minimum data for valuation
  hasMinimumDataForValuation(propertyData) {
    return propertyData.city && propertyData.propertyType && propertyData.bhk && propertyData.sizeInSqft;
  }

  // Check if we have enough data for a rough estimate
  hasPartialDataForEstimate(propertyData) {
    return propertyData.city && propertyData.propertyType && propertyData.bhk;
  }

  // Check if message is a suggestion-based query
  isSuggestionQuery(lowerMessage) {
    // Exact match for main suggestion buttons first
    const exactSuggestions = [
      'get property valuation',
      'cma analysis',
      'investment advice',
      'learn real estate terms'
    ];
    
    if (exactSuggestions.includes(lowerMessage)) {
      return true;
    }
    
    const suggestionPatterns = [
      // City comparisons and analysis
      'compare.*with other cities',
      'investment potential in',
      'market trends in',
      'best areas in.*to invest',
      'property prices in',
      'more.*property options',
      
      // Investment and portfolio queries
      'best areas to invest',
      'investment opportunities',
      'smart investment advice',
      'portfolio diversification',
      'show portfolio',
      'create.*portfolio',
      'diversified portfolio',
      'current market opportunities',
      'market timing',
      'risk assessment',
      
      // Property valuation queries
      'property valuation',
      'get exact size',
      'precise.*pricing',
      'provide exact square footage',
      'compare with similar properties',
      
      // CMA and reports
      'generate.*cma',
      'cma report',
      'detailed cma',
      'generate.*report',
      
      // Educational queries
      'explain.*process',
      'home buying',
      'what are.*costs',
      'mortgage.*explained',
      'real estate.*tips',
      'property investment.*basics',
      
      // Budget and financing
      'financing options',
      'emi calculator',
      'property inspection',
      'tax implications',
      'legal requirements',
      
      // Specific suggestion formats from the UI
      'where should i invest',
      'best investment.*cities',
      'tell me.*fun fact',
      'how can you help',
      'real estate.*trends'
    ];
    
    return suggestionPatterns.some(pattern => {
      const regex = new RegExp(pattern, 'i');
      return regex.test(lowerMessage);
    });
  }

  // Handle suggestion-based queries
  handleSuggestionQuery(message) {
    const lowerMessage = message.toLowerCase();
    
    // Handle exact suggestion button text from UI
    if (lowerMessage === 'get property valuation') {
      return {
        text: "🏠 **AI-Powered Property Valuation**\n\n📊 **Get Instant Property Estimates:**\n\nI can provide accurate valuations using our advanced ML model trained on comprehensive market data.\n\n📍 **What I Need:**\n• City/Location\n• Property type (Apartment/Villa/Independent House)\n• Number of BHK\n• Size in square feet (if known)\n\n📈 **What You'll Get:**\n• Estimated price with confidence score\n• Price range (min-max)\n• Price per square foot\n• Key valuation factors\n\n💡 **Try it now:**\n\"What's the price of a 3 BHK apartment of 1200 sqft in Mumbai?\"",
        action: 'valuation_guidance'
      };
    }
    
    if (lowerMessage === 'cma analysis') {
      return {
        text: "📊 **Comparative Market Analysis (CMA)**\n\n📈 **Professional CMA Reports Include:**\n\n🏠 **Subject Property Analysis:**\n• Detailed valuation with confidence scoring\n• Price range analysis\n• Market positioning\n\n🏘️ **Comparable Properties:**\n• 3 similar recently sold properties\n• Price per sqft comparison\n• Market status analysis\n\n📈 **Market Trends:**\n• Annual growth rates\n• Market conditions\n• Price recommendations\n\n💰 **Investment Insights:**\n• Listing price suggestions\n• Quick sale estimates\n• Rental yield projections\n\n💡 **Generate Your CMA:**\nProvide property details for instant analysis!",
        action: 'cma_guidance'
      };
    }
    
    if (lowerMessage === 'investment advice') {
      return {
        text: "🧠 **Smart Real Estate Investment Opportunities**\n\n📈 **Current Market Highlights:**\n\n✨ **Trending Opportunities:**\n• IT corridor properties in Tier-2 cities\n• Metro connectivity zones in major cities\n• Affordable housing in emerging suburbs\n• Premium properties in established areas\n\n🕰️ **Market Timing:**\n• Current Phase: Growth with selective opportunities\n• Interest Rates: Favorable for property purchase\n• Government Support: First-time buyer benefits\n\n💰 **Investment Strategies:**\n• **Budget under 50L**: Focus on emerging cities\n• **Budget 50L-1Cr**: Tier-2 growth markets\n• **Budget 1Cr+**: Metro diversification\n\n💡 **Get Specific Recommendations:**\nShare your budget for personalized opportunities!",
        action: 'investment_opportunities'
      };
    }
    
    if (lowerMessage === 'learn real estate terms') {
      return {
        text: "🎓 **Real Estate Terms & Concepts**\n\n📚 **Common Terms Explained:**\n\n• **Escrow**: Neutral third-party holds funds until conditions are met\n• **HOA**: Homeowners Association manages common areas\n• **Mortgage**: Loan where property is collateral\n• **Closing**: Final transfer of ownership\n• **Appraisal**: Professional property value assessment\n• **EMI**: Equated Monthly Installment (loan payment)\n• **Title**: Legal ownership document\n• **Deed**: Document proving ownership\n\n📊 **Key Concepts:**\n• **CMA**: Market analysis comparing similar properties\n• **ROI**: Return on Investment percentage\n• **Appreciation**: Increase in property value\n• **Rental Yield**: Annual rental income percentage\n\n💡 **Ask about specific terms:**\nExample: \"Explain what is escrow?\"",
        action: 'education_guidance'
      };
    }
    
    // City-specific queries
    if (lowerMessage.includes('compare') && lowerMessage.includes('with other cities')) {
      const cityMatch = message.match(/compare\s+(\w+)\s+with other cities/i);
      const city = cityMatch ? cityMatch[1] : null;
      if (city) return this.provideCityComparison(city);
    }
    
    if (lowerMessage.includes('market trends in')) {
      const cityMatch = message.match(/market trends in\s+(\w+)/i);
      const city = cityMatch ? cityMatch[1] : null;
      if (city) return this.provideMarketTrends(city);
    }
    
    if (lowerMessage.includes('investment potential in')) {
      const cityMatch = message.match(/investment potential in\s+(\w+)/i);
      const city = cityMatch ? cityMatch[1] : null;
      if (city) return this.provideInvestmentPotential(city);
    }
    
    if (lowerMessage.includes('best areas in') && lowerMessage.includes('to invest')) {
      const cityMatch = message.match(/best areas in\s+(\w+)\s+to invest/i);
      const city = cityMatch ? cityMatch[1] : null;
      if (city) return this.provideBestAreasInCity(city);
    }
    
    if (lowerMessage.includes('property prices in')) {
      const cityMatch = message.match(/property prices in\s+(\w+)/i);
      const city = cityMatch ? cityMatch[1] : null;
      if (city) return this.providePropertyPricesInCity(city);
    }
    
    // General investment queries
    if (lowerMessage.includes('best areas to invest') || lowerMessage.includes('where should i invest')) {
      return {
        text: "🏙️ **Best Areas to Invest in India**\n\n🏆 **Top Investment Cities by Category:**\n\n🚀 **High Growth Metros:**\n• Mumbai (2.8x) - Premium market, stable returns\n• Delhi (2.5x) - Capital advantage, infrastructure\n• Bangalore (2.2x) - IT hub, consistent demand\n\n🎯 **Balanced Growth Cities:**\n• Hyderabad (1.9x) - Tech sector growth\n• Chennai (1.8x) - Industrial & IT development\n• Pune (1.7x) - IT corridor, affordable metros\n\n💰 **Emerging Opportunities:**\n• Ahmedabad (1.4x) - Commercial hub\n• Indore (1.0x) - Government initiatives\n• Coimbatore (1.3x) - Industrial growth\n\n💡 **To get personalized recommendations:**\nTell me your budget and I'll suggest the best areas!\nExample: \"Best areas to invest 100 lakhs\"",
        action: 'general_investment_areas'
      };
    }
    
    if (lowerMessage.includes('investment opportunities') || lowerMessage.includes('smart investment advice')) {
      return {
        text: "🧠 **Smart Real Estate Investment Opportunities**\n\n📈 **Current Market Highlights:**\n\n✨ **Trending Opportunities:**\n• IT corridor properties in Tier-2 cities\n• Metro connectivity zones in major cities\n• Affordable housing in emerging suburbs\n• Premium properties in established areas\n\n🕰️ **Market Timing:**\n• Current Phase: Growth with selective opportunities\n• Interest Rates: Favorable for property purchase\n• Government Support: First-time buyer benefits\n\n💰 **Investment Strategies:**\n• **Budget under 50L**: Focus on emerging cities\n• **Budget 50L-1Cr**: Tier-2 growth markets\n• **Budget 1Cr+**: Metro diversification\n\n💡 **Get Specific Recommendations:**\nShare your budget for personalized investment opportunities!",
        action: 'investment_opportunities'
      };
    }
    
    if (lowerMessage.includes('current market opportunities') || lowerMessage.includes('market timing')) {
      const opportunities = this.modelService.getMarketOpportunityAlerts();
      return this.formatMarketOpportunitiesResponse(opportunities);
    }
    
    // Portfolio and diversification
    if (lowerMessage.includes('portfolio') || lowerMessage.includes('diversification')) {
      return {
        text: "📊 **Real Estate Portfolio Diversification**\n\n🎯 **Smart Portfolio Strategies:**\n\n💼 **Risk-Based Allocation:**\n• **Conservative (Low Risk)**: 70% Metro + 30% Tier-2\n• **Balanced (Medium Risk)**: 50% Metro + 35% Tier-2 + 15% Emerging\n• **Aggressive (High Risk)**: 30% Metro + 40% Tier-2 + 30% Emerging\n\n🏠 **Property Type Mix:**\n• Apartments: High liquidity, rental income\n• Villas: Premium appreciation, luxury segment\n• Independent Houses: Balanced growth, family preference\n\n💰 **Budget-wise Strategies:**\n• Under 1 Cr: Single market focus\n• 1-3 Cr: 2-3 market diversification\n• Above 3 Cr: Multi-city portfolio\n\n💡 **Create Your Portfolio:**\nTell me your budget and risk preference!\nExample: \"Create portfolio for 2 crores medium risk\"",
        action: 'portfolio_guidance'
      };
    }
    
    // Property valuation queries
    if (lowerMessage.includes('property valuation') || lowerMessage.includes('get property valuation')) {
      return {
        text: "🏠 **AI-Powered Property Valuation**\n\n📊 **Get Instant Property Estimates:**\n\nI can provide accurate valuations using our advanced ML model trained on comprehensive market data.\n\n📍 **What I Need:**\n• City/Location\n• Property type (Apartment/Villa/Independent House)\n• Number of BHK\n• Size in square feet (if known)\n\n📈 **What You'll Get:**\n• Estimated price with confidence score\n• Price range (min-max)\n• Price per square foot\n• Key valuation factors\n• Market comparison\n\n💡 **Try it now:**\n\"What's the price of a 3 BHK apartment of 1200 sqft in Mumbai?\"",
        action: 'valuation_guidance'
      };
    }
    
    // CMA and reports
    if (lowerMessage.includes('cma') || (lowerMessage.includes('generate') && lowerMessage.includes('report'))) {
      return {
        text: "📊 **Comprehensive Market Analysis (CMA)**\n\n📈 **Professional CMA Reports Include:**\n\n🏠 **Subject Property Analysis:**\n• Detailed valuation with confidence scoring\n• Price range analysis\n• Market positioning\n\n🏘️ **Comparable Properties:**\n• 3 similar recently sold properties\n• Price per sqft comparison\n• Market status analysis\n\n📈 **Market Trends:**\n• Annual growth rates\n• Market conditions\n• Price recommendations\n\n💰 **Investment Insights:**\n• Listing price suggestions\n• Quick sale estimates\n• Rental yield projections\n\n💡 **Generate Your CMA:**\nProvide property details for instant analysis!",
        action: 'cma_guidance'
      };
    }
    
    // Educational content
    if (lowerMessage.includes('explain') || lowerMessage.includes('home buying') || lowerMessage.includes('mortgage')) {
      return this.handleEducationalQuery(lowerMessage);
    }
    
    // Fun facts
    if (lowerMessage.includes('fun fact')) {
      const funFacts = [
        "🏠 Did you know? Mumbai's real estate prices are among the highest globally, often compared to Manhattan!",
        "📈 Interesting fact: Properties near metro stations appreciate 15-25% faster than others!",
        "🏭 Fun insight: Vastu-compliant properties in India sell 10-15% faster than others!",
        "🏙️ Amazing stat: Bangalore adds 500+ new IT professionals monthly, driving consistent housing demand!",
        "💰 Smart tip: Properties bought during monsoon season often get 5-8% better deals!"
      ];
      const randomFact = funFacts[Math.floor(Math.random() * funFacts.length)];
      return {
        text: randomFact + "\n\n💡 Want to explore investment opportunities based on such market insights? Just ask!",
        action: 'fun_fact_shared'
      };
    }
    
    // How can you help
    if (lowerMessage.includes('how can you help') || lowerMessage.includes('what can you do')) {
      return {
        text: "🤖 **I'm your AI Real Estate Assistant!** Here's how I can help:\n\n📍 **Smart Investment Bot:**\n• Best investment areas analysis\n• Budget-based recommendations\n• Portfolio diversification strategies\n\n🏠 **Property Valuation:**\n• Instant AI-powered price estimates\n• Market comparisons and trends\n• Investment potential analysis\n\n📊 **Market Analysis:**\n• CMA reports and insights\n• City comparisons\n• Market timing guidance\n\n🎓 **Real Estate Education:**\n• Process explanations\n• Market insights\n• Investment strategies\n\n💡 **Try asking:**\n• \"Best areas to invest 100 lakhs\"\n• \"Property prices in Mumbai\"\n• \"Should I invest in Bangalore?\"\n• \"What is escrow?\"",
        action: 'capabilities_explained'
      };
    }
    
    // Default fallback with more guidance
    return {
      text: "💡 **I'd be happy to help with that!**\n\nI can assist you with a wide range of real estate queries. Here are some things you can ask:\n\n🏙️ **Investment Queries:**\n• \"Best areas to invest [budget]\"\n• \"Investment opportunities in [city]\"\n• \"Market trends in [city]\"\n\n🏠 **Property Valuation:**\n• \"Price of [property] in [city]\"\n• \"Generate CMA report\"\n• \"Compare [city] with other cities\"\n\n🎓 **Learn About Real Estate:**\n• \"Explain home buying process\"\n• \"What are closing costs?\"\n• \"Mortgage types explained\"\n\nJust ask me anything about real estate!",
      action: 'general_guidance'
    };
  }
  
  // Handle educational queries
  handleEducationalQuery(lowerMessage) {
    if (lowerMessage.includes('home buying') || lowerMessage.includes('buying process')) {
      return {
        text: "🏠 **Complete Home Buying Process Guide**\n\n🔄 **Step-by-Step Process:**\n\n1️⃣ **Pre-Approval (Week 1)**\n• Check credit score\n• Get loan pre-approval\n• Determine budget\n\n2️⃣ **Property Search (Weeks 2-6)**\n• Use our valuation tools\n• Visit shortlisted properties\n• Market research\n\n3️⃣ **Make Offer (Week 7)**\n• Property inspection\n• Negotiation\n• Agreement signing\n\n4️⃣ **Legal & Financial (Weeks 8-10)**\n• Document verification\n• Loan processing\n• Registration\n\n5️⃣ **Possession (Week 11)**\n• Final inspection\n• Key handover\n• Moving in\n\n💡 **Pro Tips:**\n• Always get property valued by our AI tool\n• Check all legal documents\n• Factor in additional costs (registration, taxes)",
        action: 'home_buying_explained'
      };
    }
    
    if (lowerMessage.includes('mortgage') || lowerMessage.includes('loan')) {
      return {
        text: "🏦 **Home Loan & Mortgage Guide**\n\n💰 **Types of Home Loans:**\n\n🔹 **Fixed Rate Loan**\n• Interest rate remains constant\n• Predictable EMIs\n• Good for long-term planning\n\n🔹 **Floating Rate Loan**\n• Interest rate varies with market\n• Lower initial rates\n• Market risk involved\n\n🔹 **Special Schemes**\n• First-time buyer discounts\n• Government subsidies (PMAY)\n• Women borrower benefits\n\n📈 **Key Terms:**\n• **EMI**: Monthly payment amount\n• **Tenure**: Loan repayment period (5-30 years)\n• **Processing Fee**: 0.5-1% of loan amount\n• **Down Payment**: 20-25% of property value\n\n💡 **EMI Calculation:**\nFor ₹50L loan at 8.5% for 20 years = ₹43,391/month",
        action: 'mortgage_explained'
      };
    }
    
    // Default educational response
    return {
      text: "🎓 **Real Estate Education**\n\nI can explain various real estate topics:\n\n📄 **Process & Procedures:**\n• Home buying process\n• Selling procedure\n• Registration process\n\n💰 **Financial Aspects:**\n• Mortgage types\n• EMI calculations\n• Tax implications\n\n📈 **Market Insights:**\n• Investment strategies\n• Market trends\n• Valuation factors\n\n💡 **Ask me specific questions like:**\n• \"What is escrow?\"\n• \"Explain closing costs\"\n• \"How to calculate EMI?\"",
      action: 'educational_guidance'
    };
  }

  // Provide instant valuation if we have enough data
  provideInstantValuation(propertyData, originalMessage) {
    const lowerMessage = originalMessage.toLowerCase();
    
    if (lowerMessage.includes('cma') || lowerMessage.includes('comparative')) {
      const cmaReport = this.modelService.generateCMAReport(propertyData);
      return this.formatCMAResponse(cmaReport);
    } else if (lowerMessage.includes('investment')) {
      const investmentAnalysis = this.modelService.analyzeInvestmentPotential(propertyData);
      return this.formatInvestmentResponse(investmentAnalysis, propertyData);
    } else {
      const valuation = this.modelService.estimatePropertyValue(propertyData);
      return this.formatValuationResponse(valuation, propertyData);
    }
  }

  // Provide rough estimate with standard sizes when size is missing
  provideRoughEstimate(propertyData, originalMessage) {
    // Use standard sizes based on property type and BHK
    const standardSizes = {
      'Apartment': { 1: 500, 2: 800, 3: 1200, 4: 1600, 5: 2000 },
      'Villa': { 1: 800, 2: 1200, 3: 1800, 4: 2500, 5: 3000 },
      'Independent House': { 1: 600, 2: 1000, 3: 1500, 4: 2000, 5: 2500 }
    };
    
    const standardSize = standardSizes[propertyData.propertyType]?.[propertyData.bhk] || 1000;
    
    // Create complete property data with standard size
    const completePropertyData = {
      ...propertyData,
      sizeInSqft: standardSize
    };
    
    const lowerMessage = originalMessage.toLowerCase();
    let valuation;
    
    if (lowerMessage.includes('investment')) {
      const investmentAnalysis = this.modelService.analyzeInvestmentPotential(completePropertyData);
      return this.formatInvestmentResponse(investmentAnalysis, completePropertyData);
    } else {
      valuation = this.modelService.estimatePropertyValue(completePropertyData);
    }
    
    let response = `🏠 **Property Price Estimate - ${propertyData.city}**\n\n`;
    response += `📍 **Property:** ${propertyData.bhk} BHK ${propertyData.propertyType}\n`;
    response += `📐 **Standard Size:** ~${standardSize} sqft (typical for this configuration)\n\n`;
    
    response += `💰 **Estimated Price Range:** ₹${valuation.priceRange.min} - ₹${valuation.priceRange.max} Lakhs\n`;
    response += `📊 **Average Price:** ₹${valuation.estimatedPrice} Lakhs\n`;
    response += `📈 **Price per Sqft:** ₹${valuation.pricePerSqft} Lakhs\n`;
    response += `🎯 **Confidence:** ${valuation.confidence}% (estimated with standard size)\n\n`;
    
    response += `💡 **For more accurate pricing, please specify the exact size in square feet.**\n`;
    response += `Example: "${propertyData.bhk} BHK ${propertyData.propertyType} of 1500 sqft in ${propertyData.city}"`;
    
    return {
      text: response,
      action: 'rough_estimate_provided',
      data: { valuation, propertyData: completePropertyData, isRoughEstimate: true }
    };
  }

  // Format valuation response
  formatValuationResponse(valuation, propertyData) {
    if (valuation.error) {
      return {
        text: `I encountered an issue with the valuation: ${valuation.error}

Please ensure you provide complete property details including city, property type, BHK, and size.`,
        action: 'request_more_data'
      };
    }

    let response = `🏠 **AI-Powered Property Valuation**

`;
    response += `📍 **Location:** ${propertyData.city}
`;
    response += `🏢 **Property:** ${propertyData.bhk} BHK ${propertyData.propertyType}
`;
    response += `📐 **Size:** ${propertyData.sizeInSqft} sqft

`;
    
    response += `💰 **Estimated Value:** ₹${valuation.estimatedPrice} Lakhs
`;
    response += `📊 **Price Range:** ₹${valuation.priceRange.min} - ₹${valuation.priceRange.max} Lakhs
`;
    response += `📈 **Price per Sqft:** ₹${valuation.pricePerSqft} Lakhs
`;
    response += `🎯 **Confidence:** ${valuation.confidence}%

`;
    
    if (valuation.factors && valuation.factors.length > 0) {
      response += `🔍 **Key Valuation Factors:**
`;
      valuation.factors.forEach(factor => {
        response += `• ${factor}
`;
      });
    }
    
    response += `
💡 Want a detailed CMA report or investment analysis? Just ask!`;
    
    return {
      text: response,
      action: 'valuation_complete',
      data: { valuation, propertyData }
    };
  }

  // Format CMA response
  formatCMAResponse(cmaReport) {
    if (cmaReport.error) {
      return {
        text: `I encountered an issue generating the CMA: ${cmaReport.error}

Please provide complete property details for accurate analysis.`,
        action: 'request_more_data'
      };
    }

    let response = `📊 **Comparative Market Analysis (CMA) Report**

`;
    
    // Subject property
    const subject = cmaReport.subject_property;
    response += `🏠 **Subject Property**
`;
    response += `📍 Address: ${subject.address}
`;
    response += `💰 Estimated Value: ₹${subject.estimated_value} Lakhs
`;
    response += `📊 Price Range: ₹${subject.price_range.min} - ₹${subject.price_range.max} Lakhs
`;
    response += `📈 Price per Sqft: ₹${subject.price_per_sqft} Lakhs
`;
    response += `🎯 Confidence: ${subject.confidence}%

`;
    
    // Comparable properties
    response += `🏘️ **Comparable Properties**
`;
    cmaReport.market_analysis.comparable_properties.forEach((comp, index) => {
      response += `${index + 1}. ${comp.address} - ${comp.bhk} BHK, ${comp.size_sqft} sqft
`;
      response += `   ₹${comp.price_lakhs} Lakhs (₹${comp.price_per_sqft}/sqft) - ${comp.status}
`;
    });
    
    // Market trends
    const trends = cmaReport.market_analysis.market_trends;
    response += `
📈 **Market Analysis**
`;
    response += `📊 Market Trend: ${trends.trend}
`;
    response += `📈 Yearly Growth: ${trends.yearly_growth}
`;
    response += `🏪 Market Condition: ${trends.market_condition}

`;
    
    // Price recommendations
    const recommendations = cmaReport.market_analysis.price_recommendation;
    response += `💡 **Price Recommendations**
`;
    response += `🏷️ Suggested Listing Price: ₹${recommendations.listing_price} Lakhs
`;
    response += `⚡ Quick Sale Price: ₹${recommendations.quick_sale_price} Lakhs
`;
    response += `🏠 Monthly Rental Estimate: ₹${recommendations.rental_estimate} Lakhs

`;
    
    // Valuation factors
    if (cmaReport.valuation_factors.length > 0) {
      response += `🔍 **Key Factors**
`;
      cmaReport.valuation_factors.forEach(factor => {
        response += `• ${factor}
`;
      });
    }
    
    response += `
📅 Generated: ${cmaReport.generated_date}`;
    
    return {
      text: response,
      action: 'cma_complete',
      data: cmaReport
    };
  }

  // Format investment analysis response
  formatInvestmentResponse(analysis, propertyData) {
    let response = `📈 **Investment Analysis Report**

`;
    
    response += `📍 **Property:** ${propertyData.bhk} BHK ${propertyData.propertyType} in ${propertyData.city}
`;
    response += `📐 **Size:** ${propertyData.sizeInSqft} sqft

`;
    
    response += `🏆 **Investment Score:** ${analysis.investment_score}/100
`;
    response += `💡 **Recommendation:** ${analysis.recommendation}
`;
    response += `📈 **Expected Appreciation:** ${analysis.expected_appreciation} per year
`;
    response += `🏠 **Rental Yield:** ${analysis.rental_yield}

`;
    
    // Growth drivers
    if (analysis.growth_drivers.length > 0) {
      response += `🚀 **Growth Drivers:**
`;
      analysis.growth_drivers.forEach(driver => {
        response += `• ${driver}
`;
      });
      response += `
`;
    }
    
    // Risk factors
    if (analysis.risk_factors.length > 0) {
      response += `⚠️ **Risk Factors:**
`;
      analysis.risk_factors.forEach(risk => {
        response += `• ${risk}
`;
      });
    }
    
    response += `
💡 Need more details? Ask for a detailed CMA report or property valuation!`;
    
    return {
      text: response,
      action: 'investment_complete',
      data: { analysis, propertyData }
    };
  }
}

// Export singleton instance
export const chatBotService = new ChatBotService();
