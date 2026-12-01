const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  createOffer,
  getMyOffers,
  getAllOffers,
  toggleOffer,
} = require('../controllers/offerController');

// Customer
router.get('/my-offers', auth, getMyOffers);

// Admin
router.post('/', auth, adminAuth, createOffer);
router.get('/admin/all', auth, adminAuth, getAllOffers);
router.patch('/:id/toggle', auth, adminAuth, toggleOffer);

module.exports = router;
