const express = require('express');
const router = express.Router();
const {
  getMarketingSummary,
  getCustomersForTargeting,
} = require('../controllers/marketingController');

router.get('/summary', getMarketingSummary);
router.get('/customers', getCustomersForTargeting);

module.exports = router;
