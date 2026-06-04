const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, protectAdmin } = require('../middleware/auth');

// Customer endpoints
router.post('/', protect, appointmentController.bookAppointment);
router.get('/my-appointments', protect, appointmentController.getMyAppointments);

// Admin endpoints
router.get('/admin', protectAdmin, appointmentController.getAppointments);
router.patch('/admin/:id', protectAdmin, appointmentController.updateAppointmentStatus);

module.exports = router;
