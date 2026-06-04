const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { protectAdmin } = require('../middleware/auth');

router.get('/', hospitalController.getHospitals);
router.get('/:id', hospitalController.getHospital);

// Admin-protected routes
router.post('/', protectAdmin, hospitalController.createHospital);
router.patch('/:id', protectAdmin, hospitalController.updateHospital);
router.delete('/:id', protectAdmin, hospitalController.deleteHospital);

module.exports = router;
