const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
  },
  value: {
    type: Number,
    required: true,
    min: 0,
  },
  minOrderAmount: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null }, // cap for percentage coupons
  usageLimit: { type: Number, default: null },
  usedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date, default: null },
  applicableCategories: [{ type: String }],
  description: String,
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);
