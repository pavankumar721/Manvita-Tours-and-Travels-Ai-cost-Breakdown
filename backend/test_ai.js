const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

async function testAiRouting() {
  const from = 'Hyderabad';
  const to = 'Goa';
  
  const prompt = `
For a road trip from "${from}" to "${to}", research and estimate the following details.
Return ONLY a valid JSON object, with no markdown formatting, no code blocks, and no extra text.
The JSON must have this structure:
{
  "distance_km": number (driving distance in kilometers),
  "number_of_tolls": number (estimated number of toll plazas/booths),
  "toll_charges_inr": number (estimated total toll charges in INR for a car/SUV),
  "scenic_spot": string (one notable scenic spot or attraction along the route)
}
`;

  try {
    console.log('Sending prompt to OpenRouter...');
    const completion = await client.chat.completions.create({
      model: "openrouter/auto",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
    });
    
    const responseText = completion.choices[0].message.content.trim();
    console.log('Raw Response:', responseText);
    
    let cleanText = responseText;
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.substring(7);
    } else if (cleanText.startsWith('```')) {
      cleanText = cleanText.substring(3);
    }
    if (cleanText.endsWith('```')) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }
    cleanText = cleanText.trim();
    
    const json = JSON.parse(cleanText);
    console.log('Parsed JSON:', json);
  } catch (err) {
    console.error('Error:', err);
  }
}

testAiRouting();
