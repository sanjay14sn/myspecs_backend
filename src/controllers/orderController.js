const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, prescription, paymentMethod, couponCode } = req.body;
    console.log(`🛒 CREATE ORDER → userId: ${req.user._id}, items: ${items?.length}, paymentMethod: ${paymentMethod}, coupon: ${couponCode || 'none'}`);

    // Validate items and calculate pricing
    let subtotal = 0;
    const resolvedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product ${item.product} not found or unavailable.` });
      }
      const price = product.salePrice || product.price;
      const lensPrice = item.lensOption?.price || 0;
      subtotal += (price + lensPrice) * item.quantity;
      resolvedItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0],
        price: price + lensPrice,
        quantity: item.quantity,
        lensOption: item.lensOption,
      });
    }

    // Apply coupon
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (!coupon || (coupon.expiresAt && coupon.expiresAt < new Date())) {
        return res.status(400).json({ success: false, message: 'Invalid or expired coupon.' });
      }
      if (subtotal < coupon.minOrderAmount) {
        return res.status(400).json({ success: false, message: `Minimum order amount ₹${coupon.minOrderAmount} required for this coupon.` });
      }
      discount = coupon.type === 'percentage'
        ? Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount || Infinity)
        : coupon.value;
      coupon.usedCount += 1;
      await coupon.save();
    }

    const shipping = subtotal - discount >= 999 ? 0 : 99;
    const tax = Math.round((subtotal - discount) * 0.05); // 5% GST
    const total = subtotal - discount + shipping + tax;

    const order = await Order.create({
      user: req.user._id,
      items: resolvedItems,
      shippingAddress,
      prescription,
      paymentMethod,
      pricing: { subtotal, shipping, discount: Math.round(discount), tax, total },
      statusHistory: [{ status: 'placed', note: 'Order placed successfully.' }],
    });
    console.log(`✅ CREATE ORDER success → orderNumber: ${order.orderNumber}, total: ₹${total}`);
    res.status(201).json({ success: true, message: 'Order placed successfully.', order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders (my orders)
exports.getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    console.log(`📄 GET MY ORDERS → userId: ${req.user._id}, page: ${page}, status: ${status || 'all'}`);
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('items.product', 'name images'),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, orders, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('items.product', 'name images brand');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:id/cancel
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    if (!['placed', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage.' });
    }
    order.status = 'cancelled';
    order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by customer.' });
    await order.save();
    res.json({ success: true, message: 'Order cancelled.', order });
  } catch (err) {
    next(err);
  }
};

// ---- ADMIN ROUTES ----

// GET /api/admin/orders
exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.orderNumber = { $regex: search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);

    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('user', 'name email'),
      Order.countDocuments(filter),
    ]);
    res.json({ success: true, orders, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/orders/:id/status
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, trackingNumber } = req.body;
    console.log(`📦 UPDATE ORDER STATUS → id: ${req.params.id}, newStatus: ${status}, tracking: ${trackingNumber || 'N/A'}`);
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    order.status = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    order.statusHistory.push({ status, note: note || `Status updated to ${status}.` });
    await order.save();
    console.log(`✅ ORDER STATUS updated → orderNumber: ${order.orderNumber}, status: ${status}`);
    res.json({ success: true, message: 'Order status updated.', order });
  } catch (err) {
    console.error('❌ UPDATE ORDER STATUS error:', err.message);
    next(err);
  }
};
