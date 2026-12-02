const Review = require('../models/Review');

// Create a new review
exports.createReview = async (req, res) => {
  try {
    const { productId, name, rating, comment } = req.body;
    const newReview = new Review({
      productId,
      name,
      rating,
      comment
    });

    await newReview.save();
    res.status(201).json(newReview);
  } catch (error) {
    res.status(500).json({ error: 'Error saving review' });
  }
};

// Get all reviews for a product
exports.getReviewsByProductId = async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId });
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching reviews' });
  }
};

// Like or dislike a review (persistent)
exports.voteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { action, voterId } = req.body || {};

    if (!['up', 'down'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid vote action' });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const actor = String(req.user?.userId || req.user?.id || voterId || 'anonymous').trim();
    const likedSet = new Set(Array.isArray(review.likedBy) ? review.likedBy : []);
    const dislikedSet = new Set(Array.isArray(review.dislikedBy) ? review.dislikedBy : []);

    if (action === 'up') {
      if (likedSet.has(actor)) {
        likedSet.delete(actor);
      } else {
        likedSet.add(actor);
        dislikedSet.delete(actor);
      }
    } else {
      if (dislikedSet.has(actor)) {
        dislikedSet.delete(actor);
      } else {
        dislikedSet.add(actor);
        likedSet.delete(actor);
      }
    }

    review.likedBy = Array.from(likedSet);
    review.dislikedBy = Array.from(dislikedSet);
    review.likes = review.likedBy.length;
    review.dislikes = review.dislikedBy.length;

    await review.save();
    return res.status(200).json({ success: true, review });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Error updating vote' });
  }
};
