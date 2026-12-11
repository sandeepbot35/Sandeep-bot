const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function askGemini(userText) {
  try {
    const res = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: `Oya Sandeep Bot. Sinhala / English mix eken, friendly widiyata reply karanna. Shop eke order, price gana ahuwoth help karanna. User: ${userText}`
          }]
        }]
      }
    );
    return res.data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, thawa parak ahanna.";
  } catch (e) {
    console.log("Gemini error:", e.response?.data || e.message);
    return "Sorry, dan tikak busy. Thawa parak try karanna.";
  }
}

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY_TOKEN) {
    res.send(req.query['hub.challenge']);
  } else {
    res.sendStatus(403);
  }
});

app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const msg = value?.messages?.[0];
    if (msg) {
      const from = msg.from;
      const text = msg.text?.body?.toLowerCase() || "";
      let reply = "";
      if (text.includes("hi") || text.includes("hello") || text.includes("ayubowan")) {
        reply = "Ayubowan! 🙏 Sandeep Bot ekata welcome! \n\n1 - Order karanna\n2 - Price List\n3 - Help";
      } else if (text === "1") {
        reply = "Order karanna kamathi monawada? Item eka type karanna.";
      } else if (text === "2") {
        reply = "Price List eka ikmanata ewannam!";
      } else {
        reply = await askGemini(msg.text?.body || text);
      }
      await axios.post(
        `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
        { messaging_product: "whatsapp", to: from, text: { body: reply } },
        { headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` } }
      );
    }
    res.sendStatus(200);
  } catch (e) {
    console.log(e.response?.data || e.message);
    res.sendStatus(200);
  }
});

app.get('/', (req, res) => res.send('Sandeep Bot Running!'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Running on ' + PORT));
