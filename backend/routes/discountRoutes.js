const express = require('express');
const router = express.Router();
const {
  createDiscount,
  getDiscounts,
  toggleDiscount,
} = require('../controllers/discountController');

router.post('/', createDiscount);
router.get('/', getDiscounts);
router.patch('/:id/toggle', toggleDiscount);

module.exports = router;
