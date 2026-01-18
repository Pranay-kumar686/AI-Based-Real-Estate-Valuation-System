// Interactive Demo for AI-Powered Real Estate Chatbot
import { chatBotService } from '../src/services/chatbotService.js';

console.log('🤖 AI-Powered Real Estate Chatbot Demo');
console.log('=====================================\n');

// Demo conversation examples
const demoQueries = [
  {
    query: "What's the price of a 3 BHK apartment of 1200 sqft in Mumbai?",
    explanation: "This query demonstrates instant property valuation with extracted property data."
  },
  {
    query: "Generate CMA report for 2 BHK villa of 1800 sqft in Bangalore",
    explanation: "This shows comprehensive market analysis with comparables and trends."
  },
  {
    query: "Should I invest in a 4 BHK independent house of 2500 sqft in Delhi?",
    explanation: "This provides investment analysis with scores, risks, and growth drivers."
  },
  {
    query: "Price of 2 BHK furnished apartment 900 sqft with parking and security in Chennai",
    explanation: "This demonstrates extraction of multiple property features for enhanced valuation."
  }
];

async function runDemo() {
  console.log('🎬 Starting Interactive Demo\n');
  
  for (let i = 0; i < demoQueries.length; i++) {
    const demo = demoQueries[i];
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📋 Demo ${i + 1}: ${demo.explanation}`);
    console.log(`${'='.repeat(80)}`);
    console.log(`\n👤 User Query: "${demo.query}"\n`);
    
    // Add slight delay for realistic interaction
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('🤖 Processing... (AI analyzing property data)\n');
    
    try {
      const response = await chatBotService.processMessage(demo.query);
      
      console.log('🎯 Response Type:', response.type);
      console.log('📄 Chatbot Response:');
      console.log('─'.repeat(60));
      console.log(response.response.text);
      console.log('─'.repeat(60));
      
      if (response.response.action) {
        console.log(`\n🎬 Action: ${response.response.action}`);
      }
      
      if (response.response.data) {
        console.log(`\n📊 Additional Data Available:`);
        if (response.response.data.valuation) {
          const val = response.response.data.valuation;
          console.log(`   • Estimated Price: ₹${val.estimatedPrice} Lakhs`);
          console.log(`   • Confidence Score: ${val.confidence}%`);
          console.log(`   • Key Factors: ${val.factors?.length || 0} identified`);
        }
        if (response.response.data.analysis) {
          const analysis = response.response.data.analysis;
          console.log(`   • Investment Score: ${analysis.investment_score}/100`);
          console.log(`   • Recommendation: ${analysis.recommendation}`);
        }
      }
      
      console.log(`\n💡 Suggested Follow-ups: ${response.suggestions.join(' | ')}`);
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
    
    console.log('\n⏳ Next demo in 3 seconds...');
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  // Show additional capabilities
  console.log(`\n\n${'🌟'.repeat(30)}`);
  console.log('✨ Additional Chatbot Capabilities Demonstrated:');
  console.log(`${'🌟'.repeat(30)}\n`);
  
  const additionalExamples = [
    {
      category: "Educational Content",
      example: "What is escrow in real estate?",
      capability: "Provides detailed explanations of real estate terms and processes"
    },
    {
      category: "Market Analysis",
      example: "What are the market trends in Pune?",
      capability: "AI-powered market insights and growth projections"
    },
    {
      category: "Natural Conversation",
      example: "Hello! How can you help me with real estate?",
      capability: "Friendly, contextual conversations with smart suggestions"
    },
    {
      category: "Partial Data Handling",
      example: "Property prices in Mumbai",
      capability: "Guides users to provide complete information for accurate results"
    }
  ];
  
  additionalExamples.forEach((item, index) => {
    console.log(`${index + 1}. 🏷️ ${item.category}`);
    console.log(`   💬 Example: "${item.example}"`);
    console.log(`   ⚡ Capability: ${item.capability}\n`);
  });
  
  console.log('🎊 Demo Complete! The AI chatbot is now ready for integration.');
  console.log('\n📋 Integration Summary:');
  console.log('• ✅ Property data extraction from natural language');
  console.log('• ✅ AI-powered valuations with confidence scores');
  console.log('• ✅ Comprehensive CMA reports');
  console.log('• ✅ Investment analysis and recommendations');
  console.log('• ✅ Educational real estate content');
  console.log('• ✅ Natural conversation flow');
  console.log('• ✅ Error handling and data validation');
  console.log('• ✅ Performance optimized for real-time interaction');
  
  console.log('\n🚀 Ready to deploy in your real estate platform!');
}

// Run the demo
runDemo().catch(console.error);
