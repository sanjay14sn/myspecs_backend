const Product = require('../models/Product');

// GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const {
      category, brand, search, sort, page = 1, limit = 12,
      gender, shape, color, material, size,
      featured, bestSeller, minPrice, maxPrice,
      showAll, // admin passes showAll=true to see inactive products too
    } = req.query;

    console.log(`🔍 GET PRODUCTS → page:${page}, limit:${limit}, category:${category || 'all'}, search:"${search || ''}"`);

    const filter = showAll === 'true' ? {} : { isActive: true };
    if (category) filter.category = category;
    if (brand) filter.brand = { $in: brand.split(',') };
    if (gender) filter.gender = { $in: gender.split(',') };
    if (shape) filter.shape = { $in: shape.split(',') };
    if (color) filter.color = { $in: color.split(',') };
    if (material) filter.material = { $in: material.split(',') };
    if (size) filter.size = { $in: size.split(',') };
    if (featured === 'true') filter.isFeatured = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (minPrice || maxPrice) {
      filter.$or = [
        { salePrice: { $gte: Number(minPrice || 0), $lte: Number(maxPrice || 999999) } },
        { salePrice: null, price: { $gte: Number(minPrice || 0), $lte: Number(maxPrice || 999999) } },
      ];
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      'price-low': { price: 1 },
      'price-high': { price: -1 },
      rating: { rating: -1 },
      popular: { reviewCount: -1 },
    };
    const sortQuery = sortMap[sort] || { createdAt: -1 };
    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortQuery).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);
    console.log(`📦 GET PRODUCTS result → found: ${total} total, returning: ${products.length}`);

    res.json({
      success: true,
      products,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (err) { next(err); }
};

// GET /api/products/:id
exports.getProduct = async (req, res, next) => {
  try {
    console.log(`🔍 GET PRODUCT → id: ${req.params.id}`);
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, product });
  } catch (err) { next(err); }
};

// POST /api/products (admin)
exports.createProduct = async (req, res, next) => {
  try {
    console.log(`➕ CREATE PRODUCT → name: "${req.body.name}", brand: ${req.body.brand}, price: ${req.body.price}`);
    const product = await Product.create(req.body);
    console.log(`✅ CREATE PRODUCT success → id: ${product._id}`);
    res.status(201).json({ success: true, message: 'Product created.', product });
  } catch (err) {
    console.error('❌ CREATE PRODUCT error:', err.message);
    next(err);
  }
};

// PATCH /api/products/:id (admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product updated.', product });
  } catch (err) { next(err); }
};

// DELETE /api/products/:id (admin) - soft delete
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deactivated.' });
  } catch (err) { next(err); }
};

// GET /api/products/brands
exports.getBrands = async (req, res, next) => {
  try {
    const brands = await Product.distinct('brand', { isActive: true });
    res.json({ success: true, brands });
  } catch (err) { next(err); }
};

// PATCH /api/products/:id/toggle-wishlist
exports.toggleWishlist = async (req, res, next) => {
  try {
    const user = req.user;
    const productId = req.params.id;
    const inWishlist = user.wishlist.some(id => id.toString() === productId);
    if (inWishlist) {
      user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, inWishlist: !inWishlist, wishlist: user.wishlist });
  } catch (err) { next(err); }
};
