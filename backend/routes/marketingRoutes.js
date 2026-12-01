const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getMarketingSummary,
  getCustomersForTargeting,
} = require('../controllers/marketingController');

router.get('/summary', auth, adminAuth, getMarketingSummary);
router.get('/customers', auth, adminAuth, getCustomersForTargeting);

module.exports = router;
