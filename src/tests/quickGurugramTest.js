// Quick Test for Gurugram Query - Should Use Gemini AI Instantly
import { chatBotService } from '../services/chatBotService.js';

async function testGurugramQuery() {
  console.log('🧪 Testing Gurugram Query Detection\n');
  
  try {
    console.log('📍 Testing: "What\'s the price of a 2 BHK apartment of 900 sqft in gurugram?"');
    console.log('Expected: Should detect missing data and use Gemini AI instantly\n');
    
    const startTime = Date.now();
    
    const response = await chatBotService.processMessage(
      "What's the price of a 2 BHK apartment of 900 sqft in gurugram?"
    );
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    console.log('📊 RESULTS:');
    console.log(`⏱️  Response Time: ${responseTime}ms`);
    console.log(`🎯 Response Type: ${response.type}`);
    console.log(`📡 Response Source: ${response.response.source || 'not specified'}`);
    console.log(`📝 Response Length: ${response.response.text.length} characters`);
    console.log(`💡 Suggestions Count: ${response.suggestions.length}`);
    
    console.log('\n📄 Response Preview:');
    console.log(response.response.text.substring(0, 200) + '...');
    
    console.log('\n🔍 Analysis:');
    
    // Check if Gemini was used
    if (response.response.source === 'gemini_ai') {
      console.log('✅ SUCCESS: Gemini AI was used (as expected for missing data)');
    } else if (response.response.source === 'existing_model') {
      console.log('⚠️  WARNING: Existing model was used - may indicate validation needs improvement');
    } else if (response.response.source === 'fallback') {
      console.log('🔄 INFO: Fallback was used - may indicate Gemini API issues');
    } else {
      console.log('❓ UNKNOWN: Response source not clearly identified');
    }
    
    // Check response quality
    const hasSpecificInfo = response.response.text.includes('gurugram') || 
                           response.response.text.includes('Gurugram') ||
                           response.response.text.includes('Gurgaon');
    
    if (hasSpecificInfo) {
      console.log('✅ Response contains specific information about the queried city');
    } else {
      console.log('⚠️  Response may be too generic');
    }
    
    // Check for price information
    const hasPriceInfo = response.response.text.includes('lakh') || 
                        response.response.text.includes('price') ||
                        response.response.text.includes('₹') ||
                        response.response.text.includes('cost');
    
    if (hasPriceInfo) {
      console.log('✅ Response contains price-related information');
    } else {
      console.log('⚠️  Response may lack specific pricing information');
    }
    
    console.log('\n🎯 Summary:');
    if (response.response.source === 'gemini_ai' && hasSpecificInfo && hasPriceInfo) {
      console.log('🎉 PERFECT: Query handled correctly with Gemini AI providing specific information!');
    } else if (response.response.source === 'gemini_ai') {
      console.log('✅ GOOD: Gemini AI was used correctly for missing data');
    } else {
      console.log('⚠️  NEEDS IMPROVEMENT: System may need better validation logic');
    }
    
  } catch (error) {
    console.error('❌ Test Error:', error);
  }
}

async function testMultipleMissingDataCases() {
  console.log('\n🔬 Testing Multiple Missing Data Cases\n');
  
  const testCases = [
    {
      query: "What's the price of a 3 BHK apartment in Noida?",
      description: "Noida property query (may not be in model)"
    },
    {
      query: "Tell me about real estate investment in Gurgaon",
      description: "Gurgaon investment query"  
    },
    {
      query: "Property prices in Faridabad for 2 BHK",
      description: "Faridabad property query"
    },
    {
      query: "Best areas to invest 80 lakhs in Chandigarh",
      description: "Chandigarh investment query"
    }
  ];
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}: ${testCase.description}`);
    console.log(`Query: "${testCase.query}"`);
    
    const startTime = Date.now();
    const response = await chatBotService.processMessage(testCase.query);
    const responseTime = Date.now() - startTime;
    
    console.log(`  ⏱️ ${responseTime}ms - Source: ${response.response.source || 'unknown'} - Type: ${response.type}`);
    
    if (response.response.source === 'gemini_ai') {
      console.log('  ✅ Used Gemini AI (good for missing data)');
    } else if (response.response.source === 'existing_model') {
      console.log('  📊 Used existing model (has data available)');
    } else {
      console.log('  🔄 Used fallback');
    }
    
    console.log('');
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting Quick Gurugram and Missing Data Tests\n');
  
  await testGurugramQuery();
  await testMultipleMissingDataCases();
  
  console.log('\n✅ Tests completed!');
  console.log('\nKey points to verify:');
  console.log('- Gurugram query should trigger Gemini AI usage');
  console.log('- Response should contain specific information about the query');
  console.log('- System should provide instant responses without retry delays');
  console.log('- Missing data detection should work for various query types');
}

// Export for use
export { testGurugramQuery, testMultipleMissingDataCases, runTests };

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}
