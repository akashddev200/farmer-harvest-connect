const express = require('express');
const router = express.Router();
const { addReview, getFarmerReviews } = require('../controllers/reviewController');

router.post('/', addReview);
router.get('/farmer/:farmerId', getFarmerReviews);

module.exports = router;