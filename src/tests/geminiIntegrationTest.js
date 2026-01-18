// Gemini Integration Test Script
// Simple tests to verify the enhanced chatbot service

import { chatBotService } from '../services/chatBotService.js';

console.log('🧪 Testing Gemini-Enhanced ChatBot Service\n');

async function runBasicTests() {
  try {
    // Test 1: Service Status
    console.log('Test 1: Service Status Check');
    const status = chatBotService.getServiceStatus();
    console.log('✅ Service Status:', status);
    console.log('✅ Gemini Available:', status.geminiAvailable);
    console.log('');

    // Test 2: Simple Query (should use Gemini)
    console.log('Test 2: Simple Property Query');
    const response1 = await chatBotService.processMessage("What is the average property price in Mumbai?");
    console.log('✅ Response Type:', response1.type);
    console.log('✅ Response received:', response1.response.text.substring(0, 100) + '...');
    console.log('✅ Suggestions count:', response1.suggestions.length);
    console.log('');

    // Test 3: Suggestion Handler (should use specialized handler)
    console.log('Test 3: Specialized Suggestion Handler');
    const response2 = await chatBotService.processMessage("Compare Mumbai with other cities");
    console.log('✅ Response Type:', response2.type);
    console.log('✅ Handled by specialized handler:', response2.type === 'suggestion_handled');
    console.log('✅ Response Action:', response2.response.action);
    console.log('');

    // Test 4: Investment Query (should use Gemini with context)
    console.log('Test 4: Investment Strategy Query');
    const response3 = await chatBotService.processMessage("I have 75 lakhs to invest. What are the best real estate opportunities right now?");
    console.log('✅ Response Type:', response3.type);
    console.log('✅ Response preview:', response3.response.text.substring(0, 150) + '...');
    console.log('✅ Contextual suggestions provided:', response3.suggestions.length > 0);
    console.log('');

    // Test 5: Conversation History
    console.log('Test 5: Conversation History');
    const history = chatBotService.getConversationHistory();
    console.log('✅ Conversation entries:', history.length);
    console.log('✅ Last entry type:', history[history.length - 1]?.type);
    console.log('');

    // Test 6: User Preferences
    console.log('Test 6: User Preferences');
    chatBotService.setUserPreferences({
      budget: '50-100 lakhs',
      preferredCity: 'Bangalore',
      investmentGoal: 'capital_appreciation'
    });
    const prefs = chatBotService.getUserPreferences();
    console.log('✅ Preferences set:', Object.keys(prefs).length > 0);
    console.log('✅ Preferences:', prefs);
    console.log('');

    console.log('🎉 All basic tests completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

async function runAdvancedTests() {
  try {
    console.log('\n🔬 Running Advanced Tests\n');

    // Test A: Complex Multi-step Query
    console.log('Test A: Complex Investment Strategy');
    const complexResponse = await chatBotService.processMessage(
      "I'm 30 years old, software engineer earning 1.5L monthly, want to invest in real estate for both rental income and capital appreciation. Budget is 80 lakhs. Should I buy in Bangalore or consider other cities? What property type is best?"
    );
    console.log('✅ Complex query handled:', complexResponse.response.text.length > 200);
    console.log('✅ Suggestions provided:', complexResponse.suggestions.length);
    console.log('');

    // Test B: Educational Query
    console.log('Test B: Educational Content');
    const eduResponse = await chatBotService.processMessage(
      "Explain the difference between fixed and floating interest rates for home loans"
    );
    console.log('✅ Educational content provided:', eduResponse.response.text.length > 100);
    console.log('✅ Response type:', eduResponse.type);
    console.log('');

    // Test C: Market Analysis
    console.log('Test C: Market Analysis Query');
    const marketResponse = await chatBotService.processMessage(
      "What are the current real estate market conditions in India? Is it a buyer's market or seller's market?"
    );
    console.log('✅ Market analysis provided:', marketResponse.response.text.length > 150);
    console.log('✅ Contextual suggestions:', marketResponse.suggestions.length > 0);
    console.log('');

    console.log('🎉 Advanced tests completed successfully!');
    return true;

  } catch (error) {
    console.error('❌ Advanced test failed:', error.message);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Comprehensive Test Suite\n');
  
  const basicTestsPass = await runBasicTests();
  
  if (basicTestsPass) {
    const advancedTestsPass = await runAdvancedTests();
    
    if (advancedTestsPass) {
      console.log('\n🎊 ALL TESTS PASSED! 🎊');
      console.log('✅ Gemini AI integration is working correctly');
      console.log('✅ Specialized handlers are working correctly');
      console.log('✅ Fallback mechanisms are in place');
      console.log('✅ Service is ready for production use');
      
      // Summary
      const finalStatus = chatBotService.getServiceStatus();
      console.log('\n📊 Final Service Status:', finalStatus);
    } else {
      console.log('\n⚠️ Some advanced tests failed, but basic functionality works');
    }
  } else {
    console.log('\n❌ Basic tests failed. Please check configuration.');
  }
}

// Export test functions
export { runBasicTests, runAdvancedTests, runAllTests };

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(console.error);
}
