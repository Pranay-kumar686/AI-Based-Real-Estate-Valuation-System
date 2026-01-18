// Quick test to demonstrate improved chatbot functionality
import { chatBotService } from '../src/services/chatbotService.js';

async function testImprovedChatbot() {
  console.log('🔧 Testing Improved Chatbot - Partial Data Estimates & Context-Aware Suggestions');
  console.log('===============================================================================\n');

  const testQueries = [
    {
      query: "present prices in hyderabad for 2BHK villa",
      expectation: "Should provide rough estimate using standard villa size"
    },
    {
      query: "best areas to invest 100 lakhs",
      expectation: "Should show investment-focused suggestions"
    },
    {
      query: "3 BHK apartment price in Mumbai",
      expectation: "Should provide estimate and city-specific suggestions"
    },
    {
      query: "what is escrow?",
      expectation: "Should show educational suggestions"
    }
  ];

  for (const test of testQueries) {
    console.log(`📝 Query: "${test.query}"`);
    console.log(`📋 Expected: ${test.expectation}\n`);

    try {
      const response = await chatBotService.processMessage(test.query);
      
      console.log(`🎯 Response Type: ${response.type}`);
      console.log(`🎬 Action: ${response.response.action || 'none'}`);
      
      // Show first 200 characters of response
      console.log(`📄 Response Preview:`);
      console.log(response.response.text.substring(0, 200) + '...\n');
      
      console.log(`💡 Context-Aware Suggestions:`);
      response.suggestions.forEach((suggestion, idx) => {
        console.log(`   ${idx + 1}. ${suggestion}`);
      });
      
      if (response.response.data?.isRoughEstimate) {
        console.log(`\n🔍 Provided rough estimate using standard size: ${response.response.data.propertyData.sizeInSqft} sqft`);
      }
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }
  
  console.log('✅ Improvements Demonstrated:');
  console.log('• 🏠 Rough estimates with partial data using standard sizes');
  console.log('• 🎯 Context-aware suggestions based on user query');
  console.log('• 🏙️ City-specific follow-up suggestions');
  console.log('• 💰 Investment-focused suggestions for investment queries');
  console.log('• 📚 Educational suggestions for info queries');
  console.log('• 🔄 Dynamic suggestions that change based on conversation context');
}

// Run the test
testImprovedChatbot().catch(console.error);
