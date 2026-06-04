const Brand = require('../models/Brand');

// GET /api/brands
exports.getBrands = async (req, res, next) => {
  try {
    const brands = await Brand.find().sort({ name: 1 });
    res.json({ success: true, count: brands.length, brands });
  } catch (err) {
    next(err);
  }
};

// POST /api/brands (admin only)
exports.createBrand = async (req, res, next) => {
  try {
    const { name, image, origin } = req.body;
    console.log(`➕ CREATE BRAND → name: "${name}", origin: "${origin}"`);

    if (!name || !image || !origin) {
      return res.status(400).json({ success: false, message: 'Name, image, and origin are required.' });
    }

    const existingBrand = await Brand.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingBrand) {
      return res.status(400).json({ success: false, message: 'Brand name already exists.' });
    }

    const brand = await Brand.create({ name, image, origin });
    res.status(201).json({ success: true, message: 'Brand added successfully.', brand });
  } catch (err) {
    console.error('❌ CREATE BRAND error:', err.message);
    next(err);
  }
};

// DELETE /api/brands/:id (admin only)
exports.deleteBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findByIdAndDelete(req.params.id);
    if (!brand) {
      return res.status(404).json({ success: false, message: 'Brand not found.' });
    }
    res.json({ success: true, message: 'Brand deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
