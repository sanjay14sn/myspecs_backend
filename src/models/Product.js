const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Eyeglasses', 'Sunglasses', 'Reading Glasses', 'Contact Lenses', 'Kids'],
  },
  brand: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  salePrice: {
    type: Number,
    min: 0,
    default: null,
  },
  discount: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  description: {
    type: String,
    default: '',
  },
  images: [{ type: String }],
  gender: {
    type: String,
    enum: ['Men', 'Women', 'Unisex', 'Kids'],
    default: 'Unisex',
  },
  shape: {
    type: String,
    enum: ['Rectangle', 'Square', 'Round', 'Oval', 'Cat Eye', 'Aviator', 'Wrap', 'Geometric', 'Other'],
  },
  color: String,
  colors: {
    type: [String],
    default: [],
  },
  material: {
    type: String,
    enum: ['Metal', 'Acetate', 'Plastic', 'Titanium', 'Mixed', 'Other'],
  },
  size: {
    type: String,
    enum: ['Small', 'Medium', 'Large', 'XL'],
  },
  sizes: {
    type: [String],
    default: ['Small', 'Average', 'Large'],
  },
  frameWidth: Number,
  lensWidth: Number,
  bridgeWidth: Number,
  templeLength: Number,
  stock: {
    type: Number,
    default: 100,
    min: 0,
  },
  tags: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Auto-generate slug from name
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  // Auto-calculate discount
  if (this.salePrice && this.price) {
    this.discount = Math.round(((this.price - this.salePrice) / this.price) * 100);
  }
  // Sync colors/sizes
  if ((!this.colors || this.colors.length === 0) && this.color) {
    this.colors = [this.color];
  }
  if (!this.sizes || this.sizes.length === 0) {
    if (this.size) {
      this.sizes = [this.size];
    } else {
      this.sizes = ['Small', 'Average', 'Large'];
    }
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
