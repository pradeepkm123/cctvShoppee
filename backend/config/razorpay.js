// config/razorpay.js
const Razorpay = require('razorpay');
require('dotenv').config();

const key_id = (process.env.RAZORPAY_KEY_ID || '').replace(/["']/g, '').trim();
const key_secret = (process.env.RAZORPAY_KEY_SECRET || '').replace(/["']/g, '').trim();

if (!key_id || !key_secret) {
  console.warn('⚠️ [Razorpay] RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing in environment variables.');
}

const razorpay = new Razorpay({
  key_id: key_id || 'rzp_test_placeholder',
  key_secret: key_secret || 'placeholder_secret',
});

module.exports = razorpay;
