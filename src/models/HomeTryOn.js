const mongoose = require('mongoose');

const homeTryOnSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String,
    required: true
  },
  timeSlot: {
    type: String,
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Requested', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Requested'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('HomeTryOn', homeTryOnSchema);
