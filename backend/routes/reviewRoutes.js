const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

// POST route to create a new review
router.post('/reviews', reviewController.createReview);

// GET route to fetch reviews by product ID
router.get('/reviews/:productId', reviewController.getReviewsByProductId);

// POST route to like/dislike a review
router.post('/reviews/:reviewId/vote', reviewController.voteReview);

module.exports = router;
