import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import the chatBotService (ES module style)
const { chatBotService } = await import('../src/services/chatBotService.js');

async function runTests() {
  console.log('Running chatbot service tests...');

  const tests = [
    "Hello",
    "What's the price of a 3 BHK apartment of 1200 sqft in Mumbai?",
    "I have 75 lakhs to invest. What are the best real estate opportunities right now?",
    "Explain the home loan process",
    "What's the price of a 2 BHK in Mumbai and 3 BHK in Pune?"
  ];

  for (const t of tests) {
    try {
      console.log('\n> Query:', t);
      const res = await chatBotService.processMessage(t);
      console.log('-> Response type:', res.type);
      console.log('-> Text:', typeof res.response === 'string' ? res.response : (res.response && res.response.text) );
      if (res.suggestions) console.log('-> Suggestions:', res.suggestions.slice(0,5));
    } catch (err) {
      console.error('Error running test for:', t, err && err.message ? err.message : err);
    }
  }

  console.log('\nTest run complete.');
}

await runTests();
