// Test suite for Smart Investment Bot functionality
import { chatBotService } from '../src/services/chatbotService.js';
import { realEstateModelService } from '../src/services/realEstateModelService.js';

async function testSmartInvestmentBot() {
  console.log('🧠 Testing Smart Investment Bot - Best Areas & Opportunities');
  console.log('=============================================================\n');

  // Test Smart Investment Bot queries
  const investmentTestCases = [
    {
      name: 'Best Investment Areas Query',
      message: "Best areas to invest 100 lakhs for capital appreciation",
      description: 'Should provide top investment areas with budget and strategy'
    },
    {
      name: 'Investment Opportunities Query',
      message: "Where should I invest 75 lakhs for rental income?",
      description: 'Should suggest areas based on rental yield potential'
    },
    {
      name: 'Budget-based Investment Query',
      message: "Investment opportunities within 50 lakhs budget",
      description: 'Should provide opportunities within specified budget'
    },
    {
      name: 'Portfolio Diversification Query',
      message: "Create diversified portfolio for 200 lakhs with medium risk tolerance",
      description: 'Should create balanced portfolio allocation'
    },
    {
      name: 'Market Opportunities Query',
      message: "Current market opportunities and timing",
      description: 'Should show market timing and emerging opportunities'
    },
    {
      name: 'Property Type Investment Query',
      message: "Best villa investment opportunities within 150 lakhs",
      description: 'Should filter by property type and budget'
    },
    {
      name: 'General Investment Advice',
      message: "Where should I invest in real estate?",
      description: 'Should prompt for budget and preferences'
    },
    {
      name: 'High Budget Investment',
      message: "Best areas to invest 2 crores for balanced approach",
      description: 'Should handle crore denomination and balanced strategy'
    }
  ];

  for (const testCase of investmentTestCases) {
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
      
      console.log(`💡 Suggestions: ${response.suggestions.join(', ')}`);
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }

  // Test model service methods directly
  console.log('🔬 Testing Model Service Investment Methods');
  console.log('==========================================\n');
  
  // Test best investment areas
  console.log('💰 Best Investment Areas (Budget: 100 Lakhs, Capital Appreciation):');
  const bestAreas = realEstateModelService.getBestInvestmentAreas(100, 'capital_appreciation');
  console.log(`Recommended Areas: ${bestAreas.recommendedAreas.map(a => `${a.city} (${a.overallScore}/100)`).join(', ')}`);
  console.log(`Best Value: ${bestAreas.analysis.bestValue?.city} (Score: ${bestAreas.analysis.bestValue?.overallScore})`);
  console.log(`Highest Growth: ${bestAreas.analysis.highestGrowth?.city} (Growth: ${bestAreas.analysis.highestGrowth?.growthScore})`);
  
  // Test investment opportunities by type
  console.log('\n🏠 Investment Opportunities by Property Type (Budget: 80 Lakhs):');
  const opportunities = realEstateModelService.getInvestmentOpportunitiesByType(80);
  console.log(`Apartment Opportunities: ${opportunities.apartments.length}`);
  console.log(`Villa Opportunities: ${opportunities.villas.length}`);
  console.log(`Independent House Opportunities: ${opportunities.independentHouses.length}`);
  
  if (opportunities.apartments.length > 0) {
    const topApt = opportunities.apartments[0];
    console.log(`Top Apartment: ${topApt.city} - ${topApt.bhk} BHK, ₹${topApt.estimatedPrice}L, Score: ${topApt.investmentScore}`);
  }
  
  // Test portfolio suggestions
  console.log('\n📊 Portfolio Diversification (Budget: 150 Lakhs, Medium Risk):');
  const portfolio = realEstateModelService.generatePortfolioSuggestions(150, 'medium');
  console.log(`Allocation: Metro Stable: ₹${portfolio.allocation.metroStable}L, Tier-2: ₹${portfolio.allocation.tier2Growth}L, Emerging: ₹${portfolio.allocation.emerging}L`);
  console.log(`Expected Returns: ${portfolio.expectedReturns.totalReturn}`);
  
  portfolio.properties.forEach((p, idx) => {
    console.log(`Property ${idx + 1}: ${p.city} - ${p.bhk} BHK ${p.propertyType}, ₹${p.estimatedPrice}L (${p.category})`);
  });
  
  // Test market opportunities
  console.log('\n🕰️ Market Opportunities:');
  const marketOps = realEstateModelService.getMarketOpportunityAlerts();
  console.log(`Current Phase: ${marketOps.marketTiming.currentPhase}`);
  console.log(`Recommendation: ${marketOps.marketTiming.recommendation}`);
  
  marketOps.currentOpportunities.forEach(op => {
    console.log(`${op.type}: ${op.cities.join(', ')} - ${op.opportunity} (${op.timeframe})`);
  });
}

// Test conversation flow for investment queries
async function testInvestmentConversationFlow() {
  console.log('\n🔄 Testing Investment Conversation Flow');
  console.log('=====================================\n');
  
  chatBotService.clearConversation();
  
  const conversationFlow = [
    {
      message: "Hi! I want to invest in real estate",
      expectedTopic: "Should prompt for investment details"
    },
    {
      message: "Best areas to invest 100 lakhs",
      expectedTopic: "Should provide investment recommendations"
    },
    {
      message: "What about rental income opportunities?",
      expectedTopic: "Should focus on rental yield areas"
    },
    {
      message: "Create a diversified portfolio for 200 lakhs",
      expectedTopic: "Should create portfolio allocation"
    },
    {
      message: "Current market opportunities",
      expectedTopic: "Should show market timing and opportunities"
    }
  ];
  
  for (const step of conversationFlow) {
    console.log(`👤 User: ${step.message}`);
    console.log(`📋 Expected: ${step.expectedTopic}`);
    
    const response = await chatBotService.processMessage(step.message);
    console.log(`🤖 Bot Type: ${response.type}`);
    console.log(`🎯 Action: ${response.response.action || 'none'}`);
    console.log(`📄 Response Preview: ${response.response.text.substring(0, 100)}...`);
    console.log(`💡 Suggestions: ${response.suggestions.join(', ')}`);
    console.log('');
  }
  
  const history = chatBotService.getConversationHistory();
  console.log(`📚 Conversation History: ${history.length} exchanges recorded`);
}

// Test budget extraction accuracy
async function testBudgetExtraction() {
  console.log('\n💰 Testing Budget Extraction Accuracy');
  console.log('===================================\n');
  
  const budgetTestCases = [
    { message: "invest 100 lakhs", expected: 100 },
    { message: "budget of 75 lakh", expected: 75 },
    { message: "looking to invest 2 crores", expected: 200 },
    { message: "I have 1.5 cr to invest", expected: 150 },
    { message: "investment opportunities for 50 lakhs", expected: 50 },
    { message: "where to invest", expected: null },
    { message: "budget 85", expected: 85 }
  ];
  
  budgetTestCases.forEach(testCase => {
    const extracted = chatBotService.extractBudget(testCase.message);
    const status = extracted === testCase.expected ? '✅' : '❌';
    console.log(`${status} "${testCase.message}" → Expected: ${testCase.expected}, Got: ${extracted}`);
  });
}

// Performance test for investment calculations
async function testInvestmentPerformance() {
  console.log('\n⚡ Performance Testing Investment Calculations');
  console.log('============================================\n');
  
  const startTime = Date.now();
  
  // Test multiple investment queries
  const performanceQueries = [
    "Best areas to invest 100 lakhs",
    "Investment opportunities 75 lakhs rental income",
    "Diversified portfolio 200 lakhs medium risk",
    "Current market opportunities",
    "Villa investments within 150 lakhs"
  ];
  
  for (let i = 0; i < performanceQueries.length; i++) {
    const queryStart = Date.now();
    await chatBotService.processMessage(performanceQueries[i]);
    const queryEnd = Date.now();
    console.log(`Query ${i + 1}: ${queryEnd - queryStart}ms`);
  }
  
  const totalTime = Date.now() - startTime;
  console.log(`\nTotal Time: ${totalTime}ms`);
  console.log(`Average per query: ${(totalTime / performanceQueries.length).toFixed(2)}ms`);
  
  // Test model service performance
  console.log('\n🔬 Model Service Performance:');
  const modelStart = Date.now();
  
  realEstateModelService.getBestInvestmentAreas(100, 'capital_appreciation');
  const areasTime = Date.now() - modelStart;
  
  const portfolioStart = Date.now();
  realEstateModelService.generatePortfolioSuggestions(150, 'medium');
  const portfolioTime = Date.now() - portfolioStart;
  
  const opportunitiesStart = Date.now();
  realEstateModelService.getInvestmentOpportunitiesByType(80);
  const opportunitiesTime = Date.now() - opportunitiesStart;
  
  console.log(`Best Areas Calculation: ${areasTime}ms`);
  console.log(`Portfolio Generation: ${portfolioTime}ms`);
  console.log(`Opportunities Analysis: ${opportunitiesTime}ms`);
}

// Run all Smart Investment Bot tests
async function runAllSmartInvestmentTests() {
  try {
    await testSmartInvestmentBot();
    await testInvestmentConversationFlow();
    await testBudgetExtraction();
    await testInvestmentPerformance();
    
    console.log('\n✅ All Smart Investment Bot tests completed successfully!');
    console.log('\n🎉 Smart Investment Bot Features Available:');
    console.log('• 🏙️ Best Investment Areas Analysis');
    console.log('• 💰 Budget-based Investment Recommendations');
    console.log('• 📊 Diversified Portfolio Suggestions');
    console.log('• 🕰️ Market Timing and Opportunities');
    console.log('• 🏠 Property Type Investment Analysis');
    console.log('• 📈 ROI and Growth Potential Calculations');
    console.log('• ⚖️ Risk-based Investment Strategies');
    console.log('• 🧠 Natural Language Budget Extraction');
    
    console.log('\n💡 Sample Queries for Smart Investment Bot:');
    console.log('• "Best areas to invest 100 lakhs for capital appreciation"');
    console.log('• "Where should I invest 75 lakhs for rental income?"');
    console.log('• "Create diversified portfolio for 200 lakhs with low risk"');
    console.log('• "Current market opportunities and emerging markets"');
    console.log('• "Investment opportunities within 50 lakhs budget"');
    console.log('• "Best villa investments under 2 crores"');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run all tests
runAllSmartInvestmentTests();
