const express = require('express');
const router = express.Router();
const homeTryOnController = require('../controllers/homeTryOnController');
const { protect, protectAdmin } = require('../middleware/auth');

// Customer endpoints
router.post('/', protect, homeTryOnController.bookHomeTryOn);
router.get('/my-bookings', protect, homeTryOnController.getMyBookings);
router.patch('/:id/cancel', protect, homeTryOnController.cancelBooking);

// Admin endpoints
router.get('/admin', protectAdmin, homeTryOnController.adminGetBookings);
router.patch('/admin/:id', protectAdmin, homeTryOnController.adminUpdateStatus);

module.exports = router;
