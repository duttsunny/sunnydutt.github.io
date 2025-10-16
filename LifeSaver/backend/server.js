// server.js
// Entry point for LifeSaver backend. Sets up Express, connects to MongoDB, registers routes,
// and runs a cron job to periodically re-send SOS alerts while active.

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cron = require('node-cron');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const userRoutes = require('./routes/userRoutes');
const contactRoutes = require('./routes/contactRoutes');
const alertRoutes = require('./routes/alertRoutes');
const User = require('./models/User');
const Contact = require('./models/Contact');
const { sendAlertToContacts } = require('./utils/sendSMS');

dotenv.config();

// Connect to database
connectDB();

const app = express();

// Basic security, logging, and CORS
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
}));

// Parse JSON bodies
app.use(express.json({ limit: '1mb' }));

// Register API routes
app.use('/api/users', userRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/alerts', alertRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'LifeSaver-Backend' });
});

// Error handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`LifeSaver backend running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());

// Cron Job: Re-alert every 2 minutes for users with active alerts.
// In production, consider moving this to a dedicated worker to avoid duplicate sends.
cron.schedule('*/2 * * * *', async () => {
  try {
    const now = Date.now();
    const activeUsers = await User.find({ alertActive: true }).select(
      '_id name bloodGroup allergies diseases lastAlertAt lastLocation'
    );

    for (const user of activeUsers) {
      const last = user.lastAlertAt ? user.lastAlertAt.getTime() : 0;
      const twoMinutesMs = 2 * 60 * 1000;
      if (now - last >= twoMinutesMs) {
        const contacts = await Contact.find({ userId: user._id });
        // Compose alert message
        const mapsLink = user?.lastLocation
          ? `https://www.google.com/maps?q=${user.lastLocation.lat},${user.lastLocation.lng}`
          : 'Location unavailable';
        const message = `EMERGENCY SOS! ${user.name} needs help!\n` +
          `Blood: ${user.bloodGroup || 'N/A'}\n` +
          `Allergies: ${user.allergies || 'N/A'}\n` +
          `Diseases: ${user.diseases || 'N/A'}\n` +
          `Location: ${mapsLink}`;

        await sendAlertToContacts(contacts, message);
        // Update lastAlertAt to control cadence
        user.lastAlertAt = new Date();
        await user.save();
        console.log(`Re-alert sent for user ${user._id}`);
      }
    }
  } catch (err) {
    console.error('Cron job error:', err.message);
  }
});
