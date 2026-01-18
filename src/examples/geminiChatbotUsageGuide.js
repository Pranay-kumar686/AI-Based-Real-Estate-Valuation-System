// Enhanced ChatBot Service Usage Guide - Gemini AI Powered
// Real Estate Platform Integration Example

import { chatBotService } from '../services/chatBotService.js';

/**
 * ENHANCED CHATBOT SERVICE - NOW POWERED BY GOOGLE GEMINI AI
 * 
 * The chatbot service now combines the power of Google Gemini AI with your existing
 * specialized suggestion handlers for the best real estate assistance experience.
 * 
 * KEY FEATURES:
 * ✅ Google Gemini AI for natural conversation
 * ✅ Specialized suggestion handlers for quick responses  
 * ✅ Real estate domain expertise and context
 * ✅ Smart fallback mechanisms
 * ✅ Contextual suggestions and recommendations
 * ✅ Investment analysis and market insights
 */

// Example 1: Basic Property Valuation Query (Handled by Gemini AI)
async function example1_PropertyValuation() {
  console.log('🏠 Example 1: Property Valuation Query');
  
  const response = await chatBotService.processMessage(
    "What's the price of a 3 BHK apartment of 1200 sqft in Mumbai with parking?"
  );
  
  console.log('Response:', response.response.text);
  console.log('Suggestions:', response.suggestions);
}

// Example 2: Investment Advice (Gemini AI + Context)
async function example2_InvestmentAdvice() {
  console.log('💰 Example 2: Investment Advice');
  
  const response = await chatBotService.processMessage(
    "I have 100 lakhs budget. Where should I invest for best returns in next 5 years?"
  );
  
  console.log('Response:', response.response.text);
  console.log('Type:', response.type);
  console.log('Suggestions:', response.suggestions);
}

// Example 3: Suggestion-Based Query (Handled by Specialized Handlers)
async function example3_SuggestionHandler() {
  console.log('🔍 Example 3: Specialized Suggestion Handler');
  
  const response = await chatBotService.processMessage(
    "Compare Mumbai with other cities"
  );
  
  console.log('Response:', response.response.text);
  console.log('Action:', response.response.action);
  console.log('Handled by:', response.type); // Should be 'suggestion_handled'
}

// Example 4: Market Analysis (Gemini AI)
async function example4_MarketAnalysis() {
  console.log('📊 Example 4: Market Analysis');
  
  const response = await chatBotService.processMessage(
    "What are the current market trends in Bangalore real estate? Is it a good time to buy?"
  );
  
  console.log('Response:', response.response.text);
  console.log('Suggestions:', response.suggestions);
}

// Example 5: Educational Query (Gemini AI)
async function example5_EducationalQuery() {
  console.log('🎓 Example 5: Educational Query');
  
  const response = await chatBotService.processMessage(
    "Explain the home loan process and what documents I need for mortgage approval"
  );
  
  console.log('Response:', response.response.text);
  console.log('Suggestions:', response.suggestions);
}

// Example 6: Complex Investment Strategy (Gemini AI)
async function example6_ComplexInvestment() {
  console.log('🧠 Example 6: Complex Investment Strategy');
  
  const response = await chatBotService.processMessage(
    "I'm 35 years old, earn 2 lakhs per month, have 50 lakhs saved. Want to build a real estate portfolio for retirement. Consider both rental income and capital appreciation. What's your strategy?"
  );
  
  console.log('Response:', response.response.text);
  console.log('Suggestions:', response.suggestions);
}

// Example 7: Conversational Flow
async function example7_ConversationalFlow() {
  console.log('💬 Example 7: Natural Conversation Flow');
  
  // First message
  let response1 = await chatBotService.processMessage("Hi, I'm interested in buying property");
  console.log('User: Hi, I\'m interested in buying property');
  console.log('Bot:', response1.response.text);
  
  // Follow up
  let response2 = await chatBotService.processMessage("My budget is around 80 lakhs and I prefer Bangalore");
  console.log('\nUser: My budget is around 80 lakhs and I prefer Bangalore');
  console.log('Bot:', response2.response.text);
  
  // Specific question
  let response3 = await chatBotService.processMessage("What about Whitefield area specifically?");
  console.log('\nUser: What about Whitefield area specifically?');
  console.log('Bot:', response3.response.text);
}

// Example 8: Service Status and Debugging
async function example8_ServiceStatus() {
  console.log('🔧 Example 8: Service Status & Debugging');
  
  // Check service status
  const status = chatBotService.getServiceStatus();
  console.log('Service Status:', status);
  
  // Process with logging
  const response = await chatBotService.processMessageWithLogging(
    "Tell me about real estate investment in Delhi"
  );
}

// Example 9: User Preferences and Personalization
async function example9_UserPreferences() {
  console.log('👤 Example 9: User Preferences');
  
  // Set user preferences
  chatBotService.setUserPreferences({
    preferredCities: ['Mumbai', 'Pune'],
    budgetRange: '50-100 lakhs',
    investmentGoal: 'capital_appreciation',
    riskTolerance: 'medium'
  });
  
  const response = await chatBotService.processMessage(
    "Suggest some good investment opportunities for me"
  );
  
  console.log('Response:', response.response.text);
  console.log('User Preferences Applied:', chatBotService.getUserPreferences());
}

// Example 10: Error Handling and Fallback
async function example10_ErrorHandling() {
  console.log('🛡️ Example 10: Error Handling');
  
  try {
    const response = await chatBotService.processMessage(
      "Complex query that might test the service limits or cause issues"
    );
    
    console.log('Response received successfully');
    console.log('Service used Gemini:', response.type !== 'general_assistance');
    
  } catch (error) {
    console.error('Error handled gracefully:', error.message);
  }
}

// Run All Examples
export async function runAllExamples() {
  console.log('🚀 Running Enhanced ChatBot Service Examples\n');
  console.log('=' .repeat(60));
  
  try {
    await example1_PropertyValuation();
    console.log('\n' + '=' .repeat(60));
    
    await example2_InvestmentAdvice();
    console.log('\n' + '=' .repeat(60));
    
    await example3_SuggestionHandler();
    console.log('\n' + '=' .repeat(60));
    
    await example4_MarketAnalysis();
    console.log('\n' + '=' .repeat(60));
    
    await example5_EducationalQuery();
    console.log('\n' + '=' .repeat(60));
    
    await example6_ComplexInvestment();
    console.log('\n' + '=' .repeat(60));
    
    await example7_ConversationalFlow();
    console.log('\n' + '=' .repeat(60));
    
    await example8_ServiceStatus();
    console.log('\n' + '=' .repeat(60));
    
    await example9_UserPreferences();
    console.log('\n' + '=' .repeat(60));
    
    await example10_ErrorHandling();
    
  } catch (error) {
    console.error('Error in examples:', error);
  }
}

/**
 * INTEGRATION NOTES:
 * 
 * 1. The service automatically chooses between Gemini AI and specialized handlers
 * 2. Suggestion-based queries are handled by fast, specialized methods
 * 3. Complex queries and natural conversation use Gemini AI
 * 4. Fallback mechanisms ensure service reliability  
 * 5. Contextual suggestions enhance user experience
 * 6. Conversation history is maintained across both services
 * 
 * SUGGESTION PATTERNS HANDLED BY SPECIALIZED METHODS:
 * - "Compare [city] with other cities"
 * - "Market trends in [city]" 
 * - "Investment potential in [city]"
 * - "Best areas in [city] to invest"
 * - "Property prices in [city]"
 * - "Best areas to invest [budget]"
 * - "Current market opportunities"
 * - "Portfolio diversification advice"
 * - "Generate CMA report"
 * - Educational queries like "Explain home buying process"
 * 
 * GEMINI AI HANDLES:
 * - Natural conversation and complex queries
 * - Personalized investment strategies
 * - Market analysis and predictions
 * - Educational explanations
 * - Contextual follow-up questions
 * - Multi-factor decision making
 */

// Export for use in your application
export { chatBotService };
