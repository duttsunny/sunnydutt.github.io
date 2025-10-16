// controllers/contactController.js
// CRUD for emergency contacts

const asyncHandler = require('express-async-handler');
const Contact = require('../models/Contact');
const User = require('../models/User');

// GET /api/contacts
const getContacts = asyncHandler(async (req, res) => {
  const contacts = await Contact.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json(contacts);
});

// POST /api/contacts
const createContact = asyncHandler(async (req, res) => {
  const { name, phone, relation } = req.body;
  if (!name || !phone) {
    res.status(400);
    throw new Error('Name and phone are required');
  }
  const contact = await Contact.create({ name, phone, relation: relation || '', userId: req.user._id });

  // Optionally store ref on user for quick lookup
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { emergencyContacts: contact._id } });
  res.status(201).json(contact);
});

// PUT /api/contacts/:id
const updateContact = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contact = await Contact.findOne({ _id: id, userId: req.user._id });
  if (!contact) {
    res.status(404);
    throw new Error('Contact not found');
  }
  const { name, phone, relation } = req.body;
  if (name !== undefined) contact.name = name;
  if (phone !== undefined) contact.phone = phone;
  if (relation !== undefined) contact.relation = relation;
  await contact.save();
  res.json(contact);
});

// DELETE /api/contacts/:id
const deleteContact = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contact = await Contact.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!contact) {
    res.status(404);
    throw new Error('Contact not found');
  }
  await User.findByIdAndUpdate(req.user._id, { $pull: { emergencyContacts: contact._id } });
  res.json({ message: 'Contact removed' });
});

module.exports = { getContacts, createContact, updateContact, deleteContact };
