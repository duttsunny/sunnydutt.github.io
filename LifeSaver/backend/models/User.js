// models/User.js
// User schema: name, email, password, bloodGroup, allergies, diseases, emergencyContacts

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    bloodGroup: { type: String },
    allergies: { type: String },
    diseases: { type: String },
    // Optional reference list to contacts for quick lookups
    emergencyContacts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Contact' }],

    // Alert state
    alertActive: { type: Boolean, default: false },
    lastAlertAt: { type: Date },
    lastLocation: {
      lat: { type: Number },
      lng: { type: Number },
      accuracy: { type: Number },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
