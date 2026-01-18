// Test Fast, Concise Gemini Responses
import { chatBotService } from '../services/chatBotService.js';

async function testFastGeminiResponses() {
  console.log('⚡ Testing Fast, Concise Gemini Responses\n');
  
  const testQueries = [
    {
      query: "What's the price of a 2 BHK apartment of 900 sqft in gurugram?",
      expectedElements: ['₹', 'lakh', 'gurugram'],
      description: "Property valuation query"
    },
    {
      query: "Best investment areas for 75 lakhs budget in Delhi NCR",
      expectedElements: ['75 lakh', 'investment', 'area'],
      description: "Investment recommendation query"
    },
    {
      query: "Real estate market trends in Noida",
      expectedElements: ['noida', 'trend', 'growth'],
      description: "Market analysis query"
    }
  ];
  
  for (let i = 0; i < testQueries.length; i++) {
    const test = testQueries[i];
    console.log(`🧪 Test ${i + 1}: ${test.description}`);
    console.log(`Query: "${test.query}"`);
    
    const startTime = Date.now();
    
    try {
      const response = await chatBotService.processMessage(test.query);
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      console.log(`⏱️  Response Time: ${responseTime}ms`);
      console.log(`📡 Source: ${response.response.source || 'unknown'}`);
      console.log(`📝 Response Length: ${response.response.text.length} chars`);
      console.log(`💡 Word Count: ~${response.response.text.split(' ').length} words`);
      
      // Check response format
      const responseText = response.response.text.toLowerCase();
      
      // Check for conciseness (should be under 200 words as specified)
      const wordCount = response.response.text.split(' ').length;
      if (wordCount <= 200) {
        console.log('✅ Response is concise (≤200 words)');
      } else {
        console.log(`⚠️  Response is lengthy (${wordCount} words) - may need optimization`);
      }
      
      // Check for key elements
      let elementsFound = 0;
      test.expectedElements.forEach(element => {
        if (responseText.includes(element.toLowerCase())) {
          elementsFound++;
        }
      });
      
      if (elementsFound >= 2) {
        console.log('✅ Response contains relevant key information');
      } else {
        console.log('⚠️  Response may lack specific relevant data');
      }
      
      // Check for structured format
      const hasStructuredFormat = response.response.text.includes('**') || 
                                 response.response.text.includes('💰') ||
                                 response.response.text.includes('📊') ||
                                 response.response.text.includes('💡');
      
      if (hasStructuredFormat) {
        console.log('✅ Response uses structured format for quick scanning');
      } else {
        console.log('⚠️  Response may lack structured formatting');
      }
      
      console.log('📄 Response Preview:');
      console.log(response.response.text.substring(0, 150) + '...');
      
      // Quality assessment
      let qualityScore = 0;
      if (responseTime < 5000) qualityScore += 1; // Fast response
      if (wordCount <= 200) qualityScore += 1; // Concise
      if (elementsFound >= 2) qualityScore += 1; // Relevant
      if (hasStructuredFormat) qualityScore += 1; // Well formatted
      
      console.log(`🏆 Quality Score: ${qualityScore}/4`);
      
      if (qualityScore >= 3) {
        console.log('🎉 EXCELLENT: Fast, concise, relevant response!');
      } else if (qualityScore >= 2) {
        console.log('✅ GOOD: Response meets most criteria');
      } else {
        console.log('⚠️  NEEDS IMPROVEMENT: Response could be optimized');
      }
      
    } catch (error) {
      console.error('❌ Test Error:', error.message);
    }
    
    console.log('\n' + '-'.repeat(50) + '\n');
  }
}

async function testResponseSpeed() {
  console.log('🏃‍♂️ Testing Response Speed Optimization\n');
  
  const speedTests = [
    "Property price in Gurgaon 3 BHK",
    "Investment opportunities 50 lakhs",
    "Market trends Bangalore real estate",
    "Best areas Pune under 80 lakhs",
    "ROI analysis Delhi NCR properties"
  ];
  
  const responseTime = [];
  
  for (let i = 0; i < speedTests.length; i++) {
    const query = speedTests[i];
    console.log(`Speed Test ${i + 1}: "${query}"`);
    
    const startTime = Date.now();
    
    try {
      const response = await chatBotService.processMessage(query);
      const endTime = Date.now();
      const time = endTime - startTime;
      responseTime.push(time);
      
      console.log(`⏱️  ${time}ms - ${response.response.text.length} chars - Source: ${response.response.source || 'unknown'}`);
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }
  
  if (responseTime.length > 0) {
    const avgTime = Math.round(responseTime.reduce((a, b) => a + b, 0) / responseTime.length);
    const maxTime = Math.max(...responseTime);
    const minTime = Math.min(...responseTime);
    
    console.log('\n📊 Speed Analysis:');
    console.log(`Average Response Time: ${avgTime}ms`);
    console.log(`Fastest Response: ${minTime}ms`);
    console.log(`Slowest Response: ${maxTime}ms`);
    
    if (avgTime < 3000) {
      console.log('🚀 EXCELLENT: Very fast average response time!');
    } else if (avgTime < 5000) {
      console.log('✅ GOOD: Acceptable response time');
    } else {
      console.log('⚠️  SLOW: May need further optimization');
    }
  }
}

async function runAllTests() {
  console.log('🚀 Starting Fast Response Optimization Tests\n');
  console.log('Testing Gemini responses for speed and conciseness...\n');
  
  await testFastGeminiResponses();
  await testResponseSpeed();
  
  console.log('\n🎯 Key Optimizations Applied:');
  console.log('✅ System prompt optimized for concise responses');
  console.log('✅ Response format specified (under 200 words)');
  console.log('✅ Timeout reduced to 10 seconds');
  console.log('✅ Prompt structure simplified');
  console.log('✅ Fallback responses made concise');
  
  console.log('\n💡 Expected Improvements:');
  console.log('• Faster API processing due to shorter responses');
  console.log('• Better user experience with quick scanning');
  console.log('• Reduced data transfer and parsing time');
  console.log('• More focused, actionable information');
  
  console.log('\n✅ Tests completed!');
}

// Export functions
export { testFastGeminiResponses, testResponseSpeed, runAllTests };

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(console.error);
}
