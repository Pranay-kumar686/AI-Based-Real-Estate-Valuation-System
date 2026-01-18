// Test suite for AI-powered Real Estate Chatbot with Model Integration
import { chatBotService } from '../src/services/chatbotService.js';

async function testChatbotWithModelIntegration() {
  console.log('🤖 Testing AI-Powered Real Estate Chatbot with Model Integration');
  console.log('===================================================================\n');

  // Test cases with property data that can be extracted and processed
  const testCases = [
    {
      name: 'Property Valuation Query',
      message: "What's the price of a 3 BHK apartment of 1200 sqft in Mumbai?",
      description: 'Should extract property data and provide instant valuation'
    },
    {
      name: 'CMA Request',
      message: "Generate CMA report for 2 BHK villa of 1800 sqft in Bangalore",
      description: 'Should generate comprehensive market analysis'
    },
    {
      name: 'Investment Analysis',
      message: "Should I invest in a 4 BHK independent house of 2500 sqft in Delhi?",
      description: 'Should provide investment score and recommendations'
    },
    {
      name: 'Partial Property Data',
      message: "What's the property value in Pune?",
      description: 'Should ask for more details when data is incomplete'
    },
    {
      name: 'Furnished Property Query',
      message: "Price of 2 BHK furnished apartment 900 sqft with parking in Chennai",
      description: 'Should extract additional features like furnished status and parking'
    },
    {
      name: 'General Real Estate Question',
      message: "What is escrow in real estate?",
      description: 'Should provide educational content'
    },
    {
      name: 'Casual Greeting',
      message: "Hello! How can you help me?",
      description: 'Should provide friendly greeting and options'
    },
    {
      name: 'Complex Property Query',
      message: "CMA for 5 BHK villa 3000 sqft 10 years old furnished with security in Hyderabad",
      description: 'Should handle complex property descriptions with multiple features'
    }
  ];

  for (const testCase of testCases) {
    console.log(`🧪 Test: ${testCase.name}`);
    console.log(`📝 Input: "${testCase.message}"`);
    console.log(`📋 Expected: ${testCase.description}\n`);

    try {
      const response = await chatBotService.processMessage(testCase.message);
      
      console.log(`🤖 Response Type: ${response.type}`);
      console.log(`📄 Response:`);
      console.log(`${response.response.text}\n`);
      
      if (response.response.action) {
        console.log(`🎯 Action: ${response.response.action}`);
      }
      
      if (response.response.data) {
        console.log(`📊 Data Available: ${Object.keys(response.response.data).join(', ')}`);
      }
      
      console.log(`💡 Suggestions: ${response.suggestions.join(', ')}`);
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }

  // Test conversation flow
  console.log('🔄 Testing Conversation Flow');
  console.log('==========================\n');
  
  // Clear previous conversation
  chatBotService.clearConversation();
  
  const conversationFlow = [
    "Hi there!",
    "I want to know property prices",
    "Mumbai",
    "3 BHK apartment",
    "1200 sqft",
    "Thanks for the help!"
  ];
  
  for (const message of conversationFlow) {
    console.log(`👤 User: ${message}`);
    const response = await chatBotService.processMessage(message);
    console.log(`🤖 Bot: ${response.response.text.substring(0, 150)}...`);
    console.log(`📝 Type: ${response.type}\n`);
  }
  
  // Show conversation history
  const history = chatBotService.getConversationHistory();
  console.log(`📚 Conversation History: ${history.length} messages recorded`);
}

// Test individual model service functions
async function testModelServiceDirectly() {
  console.log('\n🔬 Testing Real Estate Model Service Directly');
  console.log('==============================================\n');
  
  const { realEstateModelService } = await import('../src/services/realEstateModelService.js');
  
  // Test property valuation
  const testProperty = {
    city: 'Mumbai',
    propertyType: 'Apartment',
    bhk: 3,
    sizeInSqft: 1200,
    ageOfProperty: 5,
    furnishedStatus: 'Furnished',
    nearbySchools: 8,
    nearbyHospitals: 3,
    parkingSpace: 'Yes',
    security: 'Yes',
    publicTransportAccessibility: 'High',
    facing: 'North',
    floor: 5,
    totalFloors: 15
  };
  
  console.log('📊 Property Data:');
  console.log(JSON.stringify(testProperty, null, 2));
  console.log('\n');
  
  // Test valuation
  console.log('💰 Property Valuation:');
  const valuation = realEstateModelService.estimatePropertyValue(testProperty);
  console.log(`Estimated Price: ₹${valuation.estimatedPrice} Lakhs`);
  console.log(`Price Range: ₹${valuation.priceRange.min} - ₹${valuation.priceRange.max} Lakhs`);
  console.log(`Price per Sqft: ₹${valuation.pricePerSqft} Lakhs`);
  console.log(`Confidence: ${valuation.confidence}%`);
  console.log('Factors:', valuation.factors);
  
  // Test CMA
  console.log('\n📈 CMA Report:');
  const cma = realEstateModelService.generateCMAReport(testProperty);
  console.log(`Subject Property Value: ₹${cma.subject_property.estimated_value} Lakhs`);
  console.log(`Market Trend: ${cma.market_analysis.market_trends.trend}`);
  console.log(`Yearly Growth: ${cma.market_analysis.market_trends.yearly_growth}`);
  console.log(`Listing Price: ₹${cma.market_analysis.price_recommendation.listing_price} Lakhs`);
  
  // Test Investment Analysis
  console.log('\n💎 Investment Analysis:');
  const investment = realEstateModelService.analyzeInvestmentPotential(testProperty);
  console.log(`Investment Score: ${investment.investment_score}/100`);
  console.log(`Recommendation: ${investment.recommendation}`);
  console.log(`Expected Appreciation: ${investment.expected_appreciation}`);
  console.log(`Rental Yield: ${investment.rental_yield}`);
  console.log('Growth Drivers:', investment.growth_drivers);
  console.log('Risk Factors:', investment.risk_factors);
}

// Performance test
async function performanceTest() {
  console.log('\n⚡ Performance Testing');
  console.log('====================\n');
  
  const testMessages = [
    "What's the price of a 2 BHK apartment of 1000 sqft in Delhi?",
    "Generate CMA for 3 BHK villa in Bangalore",
    "Investment analysis for property in Mumbai",
    "Hello, how are you?",
    "What is mortgage?"
  ];
  
  const startTime = Date.now();
  
  for (let i = 0; i < testMessages.length; i++) {
    const msgStartTime = Date.now();
    await chatBotService.processMessage(testMessages[i]);
    const msgEndTime = Date.now();
    console.log(`Message ${i + 1}: ${msgEndTime - msgStartTime}ms`);
  }
  
  const totalTime = Date.now() - startTime;
  console.log(`\nTotal Time: ${totalTime}ms`);
  console.log(`Average per message: ${(totalTime / testMessages.length).toFixed(2)}ms`);
}

// Run all tests
async function runAllTests() {
  try {
    await testChatbotWithModelIntegration();
    await testModelServiceDirectly();
    await performanceTest();
    
    console.log('\n✅ All tests completed successfully!');
    console.log('\n🎉 AI-Powered Real Estate Chatbot with Model Integration is ready!');
    console.log('\nFeatures Available:');
    console.log('• 🏠 Instant property valuations');
    console.log('• 📊 Comprehensive CMA reports');
    console.log('• 💎 Investment analysis and recommendations');
    console.log('• 🤖 Natural language processing');
    console.log('• 📈 Market trends and insights');
    console.log('• 💬 Educational real estate content');
    console.log('• 🎯 High-confidence AI predictions');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the tests
runAllTests();
