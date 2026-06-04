const Review = require('../models/Review');
const Order = require('../models/Order');
const mongoose = require('mongoose');

// GET /api/products/:id/reviews
exports.getProductReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = 'newest' } = req.query;
    const sortMap = { newest: { createdAt: -1 }, helpful: { helpfulCount: -1 }, rating: { rating: -1 } };
    const skip = (Number(page) - 1) * Number(limit);

    const [reviews, total] = await Promise.all([
      Review.find({ product: req.params.id, isApproved: true })
        .sort(sortMap[sort] || { createdAt: -1 })
        .skip(skip).limit(Number(limit))
        .populate('user', 'name avatar'),
      Review.countDocuments({ product: req.params.id, isApproved: true }),
    ]);

    const distribution = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(req.params.id), isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]);

    res.json({ success: true, reviews, total, distribution, pagination: { page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (err) { next(err); }
};

// POST /api/products/:id/reviews
exports.createReview = async (req, res, next) => {
  try {
    const { rating, title, comment, orderId } = req.body;
    let isVerified = false;
    if (orderId) {
      const order = await Order.findOne({ _id: orderId, user: req.user._id, 'items.product': req.params.id });
      if (order) isVerified = true;
    }
    const review = await Review.create({ product: req.params.id, user: req.user._id, order: orderId, rating, title, comment, isVerified });
    await review.populate('user', 'name avatar');
    res.status(201).json({ success: true, message: 'Review submitted.', review });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
    next(err);
  }
};

// PATCH /api/reviews/:id/helpful
exports.markHelpful = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpfulCount: 1 } }, { new: true });
    res.json({ success: true, helpfulCount: review.helpfulCount });
  } catch (err) { next(err); }
};

// DELETE /api/reviews/:id
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({ _id: req.params.id, user: req.user._id });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });
    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) { next(err); }
};
