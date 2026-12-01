const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createOffer,
  getMyOffers,
  getAllOffers,
  toggleOffer,
} = require('../controllers/offerController');

// Customer
router.get('/my-offers', auth, getMyOffers);

// Admin
router.post('/', createOffer);
router.get('/admin/all', getAllOffers);
router.patch('/:id/toggle', toggleOffer);

module.exports = router;
