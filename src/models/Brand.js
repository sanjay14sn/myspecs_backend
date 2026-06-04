const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Brand name is required'],
    unique: true,
    trim: true,
  },
  image: {
    type: String,
    required: [true, 'Brand image logo URL is required'],
  },
  origin: {
    type: String,
    required: [true, 'Brand origin is required (domestic or international)'],
    enum: ['domestic', 'international'],
    default: 'domestic',
  }
}, { timestamps: true });

module.exports = mongoose.model('Brand', brandSchema);
