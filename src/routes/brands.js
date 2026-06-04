const express = require('express');
const router = express.Router();
const { getBrands, createBrand, deleteBrand } = require('../controllers/brandController');
const { protectAdmin } = require('../middleware/auth');

router.get('/', getBrands);
router.post('/', protectAdmin, createBrand);
router.delete('/:id', protectAdmin, deleteBrand);

module.exports = router;
