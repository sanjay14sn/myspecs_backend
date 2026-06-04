const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  adminLogin, 
  getMe, 
  updateMe, 
  changePassword,
  getAddresses,
  addAddress,
  deleteAddress,
  updateAddress,
  toggleWishlist
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateMe);
router.patch('/change-password', protect, changePassword);

// Addresses routes
router.get('/me/addresses', protect, getAddresses);
router.post('/me/addresses', protect, addAddress);
router.delete('/me/addresses/:addressId', protect, deleteAddress);
router.patch('/me/addresses/:addressId', protect, updateAddress);

// Wishlist routes
router.post('/me/wishlist', protect, toggleWishlist);

module.exports = router;
