// controllers/alertController.js
// Handles SOS alert trigger, location updates, and nearby hospitals

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Contact = require('../models/Contact');
const { sendAlertToContacts } = require('../utils/sendSMS');
const { findNearbyHospitals } = require('../utils/findHospital');

// POST /api/alerts/trigger
// body: { lat, lng, accuracy }
const triggerAlert = asyncHandler(async (req, res) => {
  const { lat, lng, accuracy } = req.body || {};
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.alertActive = true;
  user.lastAlertAt = new Date();
  if (lat !== undefined && lng !== undefined) {
    user.lastLocation = { lat: Number(lat), lng: Number(lng), accuracy: Number(accuracy || 0) };
  }
  await user.save();

  const contacts = await Contact.find({ userId: req.user._id });
  const mapsLink = lat && lng ? `https://www.google.com/maps?q=${lat},${lng}` : 'Location unavailable';
  const message = `EMERGENCY SOS! ${user.name} needs help!\n` +
    `Blood: ${user.bloodGroup || 'N/A'}\n` +
    `Allergies: ${user.allergies || 'N/A'}\n` +
    `Diseases: ${user.diseases || 'N/A'}\n` +
    `Location: ${mapsLink}`;

  await sendAlertToContacts(contacts, message);

  res.json({ success: true, message: 'Alert sent to contacts' });
});

// POST /api/alerts/cancel
const cancelAlert = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.alertActive = false;
  await user.save();
  res.json({ success: true, message: 'Alert cancelled' });
});

// POST /api/alerts/location
// Update user last known location
const updateLocation = asyncHandler(async (req, res) => {
  const { lat, lng, accuracy } = req.body || {};
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (lat !== undefined && lng !== undefined) {
    user.lastLocation = { lat: Number(lat), lng: Number(lng), accuracy: Number(accuracy || 0) };
    await user.save();
  }
  res.json({ success: true });
});

// GET /api/alerts/hospitals?lat=..&lng=..
const getHospitals = asyncHandler(async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) {
    res.status(400);
    throw new Error('lat and lng are required');
  }
  const data = await findNearbyHospitals(Number(lat), Number(lng));
  res.json(data);
});

module.exports = { triggerAlert, cancelAlert, updateLocation, getHospitals };
