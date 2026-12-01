const express = require('express');
const router = express.Router();
const {
  createDiscount,
  getDiscounts,
  toggleDiscount,
  notifyDiscountCustomers,
} = require('../controllers/discountController');

router.post('/', createDiscount);
router.get('/', getDiscounts);
router.patch('/:id/toggle', toggleDiscount);
router.post('/:id/notify', notifyDiscountCustomers);

module.exports = router;
