require('dotenv').config();
const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

async function sendSandboxMessage() {
  try {
    const message = await client.messages.create({
      body: '✅ Hello! This is a test message from Twilio WhatsApp Sandbox.',
      from: 'whatsapp:+14155238886',   // Twilio Sandbox Number
      to: 'whatsapp:+916301578056'     // YOUR WhatsApp number
    });

    console.log('Message SID:', message.sid);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

sendSandboxMessage();
