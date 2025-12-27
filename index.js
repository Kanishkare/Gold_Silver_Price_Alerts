require('dotenv').config();
const axios = require('axios');
const cron = require('node-cron');
const twilio = require('twilio');

// ================== TWILIO ==================
const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

// ================== CONFIG ==================
const GOLD_LIMIT = 75000;    // Alert when Gold per 10g crosses this
const SILVER_LIMIT = 90000;  // Alert when Silver per kg crosses this

const OUNCE_TO_GRAM = 31.1035;

// ================== WHATSAPP ==================
async function sendWhatsApp(message) {
  try {
    await client.messages.create({
      body: message,
      from: 'whatsapp:+14155238886', // Twilio Sandbox
      to: process.env.TO_WHATSAPP
    });
    console.log("📩 WhatsApp Sent");
  } catch (err) {
    console.error("❌ WhatsApp Error:", err.message);
  }
}

// ================== PRICE FETCH ==================
async function fetchPrices() {
  try {
    const headers = {
      'x-access-token': process.env.GOLD_API_KEY,
      'Content-Type': 'application/json'
    };

    const goldRes = await axios.get(
      'https://www.goldapi.io/api/XAU/INR',
      { headers }
    );

    const silverRes = await axios.get(
      'https://www.goldapi.io/api/XAG/INR',
      { headers }
    );

    // GOLD
    const goldPerGram = goldRes.data.price / OUNCE_TO_GRAM;
    const goldPer10g = goldPerGram * 10;

    // SILVER
    const silverPerGram = silverRes.data.price / OUNCE_TO_GRAM;
    const silverPerKg = silverPerGram * 1000;

    console.log(`
==============================
📊 CURRENT METAL PRICES
==============================
🟡 GOLD
• Per gram : ₹${goldPerGram.toFixed(2)}
• Per 10g  : ₹${goldPer10g.toFixed(2)}

⚪ SILVER
• Per gram : ₹${silverPerGram.toFixed(2)}
• Per kg   : ₹${silverPerKg.toFixed(2)}
==============================
`);

    // ================== ALERTS ==================
    if (goldPer10g > GOLD_LIMIT) {
      await sendWhatsApp(
        `🚨 GOLD ALERT 🚨
Gold crossed ₹${GOLD_LIMIT}

🟡 Gold Price
• Per gram : ₹${goldPerGram.toFixed(2)}
• Per 10g  : ₹${goldPer10g.toFixed(2)}`
      );
    }

    if (silverPerKg > SILVER_LIMIT) {
      await sendWhatsApp(
        `🚨 SILVER ALERT 🚨
Silver crossed ₹${SILVER_LIMIT}

⚪ Silver Price
• Per gram : ₹${silverPerGram.toFixed(2)}
• Per kg   : ₹${silverPerKg.toFixed(2)}`
      );
    }

  } catch (err) {
    console.error("❌ Price Fetch Error:", err.message);
  }
}

// ================== SCHEDULER ==================
// Runs every 10 minutes
cron.schedule('*/10 * * * *', fetchPrices);

// Run once on startup
fetchPrices();
