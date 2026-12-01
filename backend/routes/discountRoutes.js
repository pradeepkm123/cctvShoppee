const express = require('express');
const router = express.Router();
const {
  createDiscount,
  getDiscounts,
  toggleDiscount,
  notifyDiscountCustomers,
  updateDiscount,
  deleteDiscount,
} = require('../controllers/discountController');

router.post('/', createDiscount);
router.get('/', getDiscounts);
router.put('/:id', updateDiscount);
router.delete('/:id', deleteDiscount);
router.patch('/:id/toggle', toggleDiscount);
router.post('/:id/notify', notifyDiscountCustomers);

module.exports = router;
