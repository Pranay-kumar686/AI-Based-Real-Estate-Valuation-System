// Test suggestion button queries specifically
import { ChatBotService } from '../src/services/chatBotService.js';

const chatBot = new ChatBotService();

const suggestionTests = [
  'Get property valuation',
  'CMA analysis',
  'Investment advice',
  'Learn real estate terms'
];

console.log('Testing Suggestion Button Queries...\n');

for (const query of suggestionTests) {
  try {
    const response = await chatBot.processMessage(query);
    console.log(`> Query: "${query}"`);
    console.log(`✅ Response Object:`, JSON.stringify(response, null, 2).substring(0, 300));
    
    // Handle both response object and text property
    const responseText = response?.response?.text || response?.text;
    if (responseText) {
      console.log(`📝 Response preview: ${responseText.substring(0, 100)}...`);
    } else {
      console.log('⚠️ No response text found');
    }
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
  console.log('---\n');
}

console.log('Suggestion tests complete!');

