require('./server/node_modules/dotenv').config({ path: 'server/.env' });

async function checkModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('Testing with API key prefix:', apiKey ? apiKey.slice(0, 10) : 'none');
  
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    console.log('List models HTTP status:', res.status);
    if (res.ok) {
      const data = await res.json();
      const modelNames = (data.models || []).map(m => m.name.replace('models/', ''));
      console.log('Available models:', modelNames.filter(m => m.includes('flash') || m.includes('gemini')));
    } else {
      const err = await res.text();
      console.log('Error listing models:', err);
    }
  } catch (e) {
    console.error('Fetch error:', e.message);
  }
}

checkModels();
