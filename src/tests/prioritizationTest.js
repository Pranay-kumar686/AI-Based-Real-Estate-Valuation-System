// Test Script for Prioritization Logic
// Verify that existing model is tried first, then Gemini AI as fallback

import { chatBotService } from '../services/chatBotService.js';

console.log('🧪 Testing Chatbot Prioritization Logic\n');

async function testPrioritization() {
  try {
    console.log('📊 Service Status:');
    const status = chatBotService.getServiceStatus();
    console.log(JSON.stringify(status, null, 2));
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 1: Query that existing model should handle instantly
    console.log('Test 1: Query existing model can handle (should be INSTANT)');
    const startTime1 = Date.now();
    
    const response1 = await chatBotService.processMessage("Compare Mumbai with other cities");
    
    const endTime1 = Date.now();
    const responseTime1 = endTime1 - startTime1;
    
    console.log(`✅ Response Time: ${responseTime1}ms`);
    console.log(`✅ Response Type: ${response1.type}`);
    console.log(`✅ Response Source: ${response1.response.source || 'not specified'}`);
    console.log(`✅ Response Preview: ${response1.response.text.substring(0, 100)}...`);
    console.log('\n');

    // Test 2: Simple property valuation (existing model should handle)
    console.log('Test 2: Property valuation query (existing model priority)');
    const startTime2 = Date.now();
    
    const response2 = await chatBotService.processMessage("What is the price of a 3 BHK apartment in Mumbai?");
    
    const endTime2 = Date.now();
    const responseTime2 = endTime2 - startTime2;
    
    console.log(`✅ Response Time: ${responseTime2}ms`);
    console.log(`✅ Response Type: ${response2.type}`);
    console.log(`✅ Response Source: ${response2.response.source || 'not specified'}`);
    console.log(`✅ Has Suggestions: ${response2.suggestions.length > 0}`);
    console.log('\n');

    // Test 3: Complex query that might need Gemini
    console.log('Test 3: Complex investment strategy (may use Gemini if existing model lacks data)');
    const startTime3 = Date.now();
    
    const response3 = await chatBotService.processMessage(
      "I'm 28, earn 150k monthly, want to build real estate portfolio for retirement, considering both growth and rental income, what's the best strategy for Indian market?"
    );
    
    const endTime3 = Date.now();
    const responseTime3 = endTime3 - startTime3;
    
    console.log(`✅ Response Time: ${responseTime3}ms`);
    console.log(`✅ Response Type: ${response3.type}`);
    console.log(`✅ Response Source: ${response3.response.source || 'not specified'}`);
    console.log(`✅ Response Length: ${response3.response.text.length} chars`);
    console.log('\n');

    // Test 4: Educational query
    console.log('Test 4: Educational query (existing model priority)');
    const startTime4 = Date.now();
    
    const response4 = await chatBotService.processMessage("What is escrow in real estate?");
    
    const endTime4 = Date.now();
    const responseTime4 = endTime4 - startTime4;
    
    console.log(`✅ Response Time: ${responseTime4}ms`);
    console.log(`✅ Response Type: ${response4.type}`);
    console.log(`✅ Response Source: ${response4.response.source || 'not specified'}`);
    console.log('\n');

    // Summary
    console.log('📋 PRIORITIZATION TEST SUMMARY:');
    console.log(`Average Response Time: ${(responseTime1 + responseTime2 + responseTime3 + responseTime4) / 4}ms`);
    
    const history = chatBotService.getConversationHistory();
    const sources = history.map(h => h.source).filter(s => s);
    
    console.log('Response Sources Used:', [...new Set(sources)]);
    
    const existingModelCount = sources.filter(s => s === 'existing_model').length;
    const geminiCount = sources.filter(s => s === 'gemini_ai').length;
    const fallbackCount = sources.filter(s => s === 'fallback').length;
    
    console.log(`✅ Existing Model Used: ${existingModelCount} times`);
    console.log(`📡 Gemini AI Used: ${geminiCount} times`);
    console.log(`🔄 Fallback Used: ${fallbackCount} times`);
    
    if (existingModelCount > 0) {
      console.log('\n🎉 SUCCESS: Prioritization is working! Existing model is being used first.');
    } else {
      console.log('\n⚠️ WARNING: Existing model not being prioritized as expected.');
    }

  } catch (error) {
    console.error('❌ Test Error:', error);
  }
}

async function testInstantResponses() {
  console.log('\n⚡ Testing Instant Response Patterns\n');

  const instantQueries = [
    "Compare Mumbai with other cities",
    "Market trends in Bangalore", 
    "Investment potential in Delhi",
    "Best areas in Chennai to invest",
    "Property prices in Pune",
    "Tell me a real estate fun fact",
    "Explain home buying process"
  ];

  for (let i = 0; i < instantQueries.length; i++) {
    const query = instantQueries[i];
    console.log(`Testing ${i + 1}/${instantQueries.length}: "${query}"`);
    
    const startTime = Date.now();
    const response = await chatBotService.processMessage(query);
    const responseTime = Date.now() - startTime;
    
    console.log(`  ⏱️ ${responseTime}ms - Type: ${response.type} - Source: ${response.response.source || 'unknown'}`);
    
    // Instant responses should be under 100ms for existing model
    if (responseTime < 100 && response.response.source === 'existing_model') {
      console.log(`  ✅ INSTANT response achieved!`);
    } else if (responseTime < 1000) {
      console.log(`  ⚡ Fast response`);
    } else {
      console.log(`  ⏳ Slow response (may have used Gemini AI)`);
    }
    console.log('');
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Prioritization and Performance Tests\n');
  
  await testPrioritization();
  await testInstantResponses();
  
  console.log('\n🎊 All tests completed!');
  console.log('\n💡 Key Points:');
  console.log('- Existing model provides instant responses for known patterns');
  console.log('- Gemini AI is used only when existing model lacks specific data');
  console.log('- Smart fallback ensures service reliability');
  console.log('- User gets immediate feedback in all scenarios');
}

// Export for use
export { testPrioritization, testInstantResponses, runAllTests };

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(console.error);
}
