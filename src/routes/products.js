const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct,
  deleteProduct, getBrands, toggleWishlist,
} = require('../controllers/productController');
const { protect, protectAdmin } = require('../middleware/auth');

router.get('/', getProducts);
router.get('/brands', getBrands);
router.get('/:id', getProduct);

// Protected customer routes
router.patch('/:id/wishlist', protect, toggleWishlist);

// Admin routes
router.post('/', protectAdmin, createProduct);
router.patch('/:id', protectAdmin, updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

// Reviews sub-route
const { getProductReviews, createReview } = require('../controllers/reviewController');
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', protect, createReview);

module.exports = router;
