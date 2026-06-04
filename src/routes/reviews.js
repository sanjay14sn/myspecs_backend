const express = require('express');
const router = express.Router();
const { markHelpful, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.patch('/:id/helpful', markHelpful);
router.delete('/:id', protect, deleteReview);

module.exports = router;
