// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');

// 1. Create Razorpay Order
router.post('/create-order', auth, paymentController.createPaymentOrder);

// 2. Verify Razorpay Payment (both /verify and /verify-payment)
router.post('/verify', auth, paymentController.verifyPayment);
router.post('/verify-payment', auth, paymentController.verifyPayment);

// 3. Retry Payment for an existing order
router.post('/retry', auth, paymentController.retryPayment);

// 4. Webhook listener (Public, verified via x-razorpay-signature)
router.post('/webhook', paymentController.handleWebhook);

// 5. Customer Payment History
router.get('/my-payments', auth, paymentController.getUserPayments);

// 6. Admin Payment Dashboard & Refunds
router.get('/admin/all', auth, paymentController.getAdminPayments);
router.post('/refund', auth, paymentController.refundPayment);
router.post('/admin/refund', auth, paymentController.refundPayment);

// 7. Backward compatibility: payment link
router.post('/payment-link', auth, paymentController.sendPaymentLink);

module.exports = router;
