const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_NUMBER_ID;
const VERIFY = process.env.VERIFY_TOKEN || "sandeep123";
const GEMINI = process.env.GEMINI_API_KEY;

async function askAI(text) {
  try {
    const r = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI}`,
      { contents: [{ parts: [{ text: `You are Sandeep Bot, funny friendly Sri Lankan friend. Reply in Sinhala mix like user speaks, short, funny. User said: ${text}` }] }] },
      { timeout: 8000 }
    );
    return r.data.candidates[0].content.parts[0].text;
  } catch(e) {
    console.log("AI fail", e.message);
    return null;
  }
}

async function send(to, text) {
  await axios.post(`https://graph.facebook.com/v21.0/${PHONE_ID}/messages`,
    { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } },
    { headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } });
}

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY) return res.send(req.query['hub.challenge']);
  res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  res.json({status: 'ok'});
  try {
    const m = req.body.entry[0].changes[0].value.messages[0];
    const txt = m.text.body;
    let reply = await askAI(txt);
    if (!reply) {
      // AI weda kare nathnam, meka hamadama enawa
      reply = `Ahh "${txt}" kiyala? 😂 Eka nam maru kathawak! Thawa tikak wisthara kiyapan, mama ahagena inne.`;
    }
    await send(m.from, reply);
  } catch(e) { console.log(e.message); }
});

app.get('/', (req, res) => res.send('Live'));
app.listen(10000, () => console.log('Live'));
