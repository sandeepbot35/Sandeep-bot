const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || process.env.WHATSAPP_PHONE_ID;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "sandeep123";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function askGemini(userText) {
  try {
    const res = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: `You are Sandeep Bot, a friendly shop assistant in Sri Lanka. Reply in same language user speaks (Sinhala mix / English). Keep reply short, friendly. Shop: T-Shirts, Shirts. User: ${userText}` }] }] }
    );
    return res.data.candidates[0].content.parts[0].text;
  } catch(e) {
    console.log("Gemini error", e.message);
    return null;
  }
}

async function sendMsg(to, text) {
  await axios.post(`https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`, {
    messaging_product: 'whatsapp', to, type: 'text', text: { body: text }
  }, { headers: { 'Authorization': `Bearer ${WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' } });
}

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY_TOKEN) return res.send(req.query['hub.challenge']);
  res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  try {
    const msgObj = req.body.entry[0].changes[0].value.messages[0];
    const text = msgObj.text.body;
    let reply = await askGemini(text);
    if (!reply) reply = "Ayubowan! 🙏 Mokakda one? Price / Order / Delivery kiyala ahapan.";
    await sendMsg(msgObj.from, reply);
  } catch(e) { console.log(e.message); }
  res.json({status: 'ok'});
});

app.get('/', (req, res) => res.send('Bot Live!'));
app.listen(10000, () => console.log('Live'));
