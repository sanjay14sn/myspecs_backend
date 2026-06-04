const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  timings: { type: String, required: true },
  image: { type: String }
});

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String }
});

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  address: { type: String, required: true },
  pinCode: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  latitude: { type: Number },
  longitude: { type: Number },
  distance: { type: String },
  availableToday: { type: Boolean, default: true },
  timings: { type: String, default: '09:00 AM - 07:00 PM' },
  contact: { type: String, required: true },
  doctors: [doctorSchema],
  services: [serviceSchema],
  image: { type: String },
  isBranded: { type: Boolean, default: false },
  category: { type: String, enum: ['Eyes', 'Pediatrician', 'General'], default: 'General' },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Hospital', hospitalSchema);
