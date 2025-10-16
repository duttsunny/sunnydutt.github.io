// utils/sendSMS.js
// Twilio helper to send SMS/WhatsApp to a list of contacts

const twilio = require('twilio');

const getTwilioClient = () => {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = process.env;
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
    throw new Error('Twilio credentials are not set in environment');
  }
  return twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
};

const formatPhone = (phone) => {
  const trimmed = String(phone).trim();
  // Expect E.164 like +15551234567 for SMS, or 'whatsapp:+15551234567' for WhatsApp
  // If missing leading '+', try to add from TWILIO_DEFAULT_COUNTRY (e.g., +91)
  if (trimmed.startsWith('whatsapp:')) return trimmed; // already whatsapp format
  if (trimmed.startsWith('+')) return trimmed;
  const defaultCountry = process.env.TWILIO_DEFAULT_COUNTRY || '+1';
  return `${defaultCountry}${trimmed}`;
};

async function sendMessage(to, body, channel) {
  const client = getTwilioClient();
  const useWhatsApp = channel === 'whatsapp';
  const toNumber = useWhatsApp ? `whatsapp:${formatPhone(to).replace(/^whatsapp:/, '')}` : formatPhone(to);
  const fromNumber = useWhatsApp
    ? process.env.TWILIO_WHATSAPP_FROM
    : process.env.TWILIO_SMS_FROM;

  if (!fromNumber) {
    throw new Error('Missing TWILIO_WHATSAPP_FROM or TWILIO_SMS_FROM');
  }

  const message = await client.messages.create({
    body,
    to: toNumber,
    from: fromNumber,
  });
  return message.sid;
}

async function sendAlertToContacts(contacts, message) {
  const results = [];
  const channel = (process.env.TWILIO_CHANNEL || 'sms').toLowerCase();
  for (const contact of contacts) {
    try {
      const sid = await sendMessage(contact.phone, message, channel);
      results.push({ contact: contact._id, sid });
    } catch (err) {
      // Log and continue
      console.error(`Failed to send to ${contact.phone}:`, err.message);
      results.push({ contact: contact._id, error: err.message });
    }
  }
  return results;
}

module.exports = { sendAlertToContacts };
