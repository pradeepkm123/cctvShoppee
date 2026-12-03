// controllers/paymentController.js
const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');
const whatsappService = require('../services/whatsappService');
const { sendNotification } = require('../services/notificationService');
const { recordCouponUsage } = require('../services/couponService');

/**
 * Helper to extract user ID from req.user
 */
const getUserId = (req) => {
  return req.user?.userId || req.user?.id || req.user?._id;
};

/**
 * STEP 1: Create Razorpay Order
 * POST /api/payments/create-order
 */
exports.createPaymentOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const userId = getUserId(req);

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required to initiate payment',
      });
    }

    // 1. Find existing order belonging to logged-in customer
    const order = await Order.findOne({
      _id: orderId,
      userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or does not belong to this user',
      });
    }

    if (order.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This order is already paid',
        order,
      });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay for a cancelled order',
      });
    }

    // 2. Amount in paise (1 INR = 100 paise)
    const amountInPaise = Math.round(Number(order.totalAmount) * 100);

    if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Minimum payment amount is 100 paise (₹1)',
      });
    }

    // 3. Create order on Razorpay
    const receiptId = `rcpt_${order._id.toString().slice(-8)}_${Date.now().toString().slice(-4)}`;
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: receiptId,
      notes: {
        orderId: order._id.toString(),
        userId: userId ? userId.toString() : 'guest',
        customerPhone: order.shippingAddress?.phone || 'N/A',
        customerEmail: order.shippingAddress?.email || 'N/A',
      },
    });

    // 4. Record payment attempt in Payment model
    let payment = await Payment.findOne({
      orderId: order._id,
      status: { $in: ['CREATED', 'FAILED'] },
    });

    if (payment) {
      payment.razorpayOrderId = razorpayOrder.id;
      payment.amount = amountInPaise;
      payment.status = 'CREATED';
      payment.attempts = (payment.attempts || 1) + 1;
      await payment.save();
    } else {
      payment = await Payment.create({
        userId,
        orderId: order._id,
        razorpayOrderId: razorpayOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        status: 'CREATED',
        attempts: 1,
        notes: {
          receipt: receiptId,
        },
      });
    }

    console.log(`💳 [Razorpay] Created order ${razorpayOrder.id} for CCTV Order #${order._id} (₹${order.totalAmount})`);

    const razorpayKey = (process.env.RAZORPAY_KEY_ID || '').replace(/["']/g, '').trim();

    return res.status(201).json({
      success: true,
      message: 'Razorpay payment order generated',
      key: razorpayKey,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      razorpayOrderId: razorpayOrder.id,
      paymentRecordId: payment._id,
      order: {
        _id: order._id,
        totalAmount: order.totalAmount,
        shippingAddress: order.shippingAddress,
      },
    });
  } catch (error) {
    console.error('❌ [Razorpay] Create Payment Order Error:', error);
    const statusCode = error?.statusCode === 401 ? 401 : 500;
    return res.status(statusCode).json({
      success: false,
      message: error?.error?.description || error.message || 'Unable to create Razorpay payment order',
    });
  }
};

/**
 * STEP 2: Verify Razorpay Payment Signature & Capture
 * POST /api/payments/verify
 */
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const userId = getUserId(req);

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification details are incomplete (order_id, payment_id, and signature required)',
      });
    }

    // 1. Locate Payment record
    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found for this Razorpay order ID',
      });
    }

    // 2. Cryptographically verify signature
    const secret = (process.env.RAZORPAY_KEY_SECRET || '').replace(/["']/g, '').trim();
    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const signatureBuffer = Buffer.from(generatedSignature, 'utf8');
    const receivedBuffer = Buffer.from(razorpay_signature, 'utf8');

    const isSignatureValid =
      signatureBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(signatureBuffer, receivedBuffer);

    if (!isSignatureValid) {
      console.warn(`⚠️ [Razorpay] Signature mismatch for payment ${razorpay_payment_id}`);
      payment.status = 'FAILED';
      payment.errorReason = 'Invalid cryptographic signature';
      await payment.save();

      await Order.updateOne(
        { _id: payment.orderId },
        { $set: { paymentStatus: 'Failed' } }
      );

      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Verification rejected.',
      });
    }

    // 3. Fetch payment from Razorpay API to verify live status
    const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      razorpayPayment.order_id !== payment.razorpayOrderId ||
      Number(razorpayPayment.amount) !== Number(payment.amount) ||
      razorpayPayment.currency !== payment.currency
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment attributes (amount/currency) do not match server records',
      });
    }

    // 4. Handle non-captured states
    if (razorpayPayment.status !== 'captured') {
      if (razorpayPayment.status === 'authorized') {
        await Payment.updateOne(
          { _id: payment._id, status: { $ne: 'CAPTURED' } },
          {
            $set: {
              status: 'AUTHORIZED',
              razorpayPaymentId: razorpay_payment_id,
              razorpaySignature: razorpay_signature,
              method: razorpayPayment.method || 'card',
            },
          }
        );

        await Order.updateOne(
          { _id: payment.orderId },
          { $set: { paymentStatus: 'Authorized' } }
        );

        return res.status(202).json({
          success: false,
          pending: true,
          message: 'Payment authorized by bank, awaiting auto-capture.',
        });
      }

      await Payment.updateOne(
        { _id: payment._id },
        {
          $set: {
            status: 'FAILED',
            errorReason: razorpayPayment.error_description || 'Payment not captured',
            errorCode: razorpayPayment.error_code || null,
          },
        }
      );

      await Order.updateOne(
        { _id: payment.orderId },
        { $set: { paymentStatus: 'Failed' } }
      );

      return res.status(400).json({
        success: false,
        message: `Payment failed or not captured. Current status: ${razorpayPayment.status}`,
      });
    }

    // 5. Update Payment Record to CAPTURED
    await Payment.updateOne(
      { _id: payment._id },
      {
        $set: {
          status: 'CAPTURED',
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          method: razorpayPayment.method || 'UPI',
        },
      }
    );

    // 6. Confirm Customer's Order in MongoDB
    const confirmedOrder = await Order.findOneAndUpdate(
      { _id: payment.orderId },
      {
        $set: {
          paymentStatus: 'Paid',
          status: 'Confirmed',
          paymentMethod: (razorpayPayment.method || 'UPI').toUpperCase(),
        },
        $push: {
          timeline: {
            status: 'Confirmed',
            description: `Payment of ₹${payment.amount / 100} captured successfully via Razorpay (${razorpayPayment.method || 'UPI'})`,
            timestamp: new Date(),
            color: '#10B981',
            user: 'Razorpay Gateway',
          },
        },
      },
      { new: true }
    );

    console.log(`✅ [Razorpay] Payment verified! Order #${payment.orderId} marked Confirmed & Paid.`);

    // 7. Dispatch WhatsApp Flipkart-style order confirmation, finalize coupon usage & real-time notification
    if (confirmedOrder) {
      if (confirmedOrder.couponCode) {
        recordCouponUsage({
          code: confirmedOrder.couponCode,
          userId: confirmedOrder.userId,
          orderId: confirmedOrder._id,
        }).catch((err) => console.error('[Coupon] payment verify usage record error:', err.message));
      }
      whatsappService.notifyOrderConfirmed(confirmedOrder).catch((err) => {
        console.error('[WhatsApp] notifyOrderConfirmed error:', err.message);
      });
      sendNotification({
        userId: confirmedOrder.userId,
        title: 'Payment Successful!',
        message: `Payment of ₹${payment.amount / 100} received for order #${confirmedOrder._id.toString().slice(-6)}.`,
        type: 'payment',
        redirectUrl: `/order_details/${confirmedOrder._id}`,
      }).catch((err) => console.error('[Notification] payment verify error:', err.message));
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed successfully',
      order: confirmedOrder,
      payment: {
        paymentId: razorpay_payment_id,
        status: 'CAPTURED',
        method: razorpayPayment.method,
      },
    });
  } catch (error) {
    console.error('❌ [Razorpay] Verify Payment Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Payment verification failed',
    });
  }
};

/**
 * STEP 3: Razorpay Webhook Event Receiver
 * POST /api/payments/webhook
 */
exports.handleWebhook = async (req, res) => {
  try {
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || 'cctvshoppee_razorpay_secret_2026')
      .replace(/["']/g, '')
      .trim();

    const receivedSignature = req.headers['x-razorpay-signature'];
    const eventId = req.headers['x-razorpay-event-id'];

    if (!receivedSignature) {
      console.warn('⚠️ [Razorpay Webhook] Missing x-razorpay-signature header');
      return res.status(400).send('Missing signature');
    }

    // Verify webhook signature using raw body
    const rawBodyBuffer = req.rawBody || Buffer.from(JSON.stringify(req.body));
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBodyBuffer)
      .digest('hex');

    const validSignature =
      crypto.timingSafeEqual(Buffer.from(expectedSignature, 'utf8'), Buffer.from(receivedSignature, 'utf8'));

    if (!validSignature) {
      console.error('❌ [Razorpay Webhook] Invalid webhook signature');
      return res.status(400).send('Invalid webhook signature');
    }

    const event = req.body;
    const eventType = event.event;
    console.log(`🔔 [Razorpay Webhook] Received Event: ${eventType} (ID: ${eventId || event.id})`);

    // Idempotency: check if this event was already processed
    if (eventId) {
      const alreadyProcessed = await Payment.findOne({ rawWebhookEventId: eventId });
      if (alreadyProcessed) {
        console.log(`⏩ [Razorpay Webhook] Event ${eventId} already handled. Skipping duplicate.`);
        return res.status(200).json({ status: 'already_processed' });
      }
    }

    // Handle Event Types
    switch (eventType) {
      case 'payment.captured': {
        const paymentEntity = event.payload?.payment?.entity;
        if (paymentEntity) {
          const razorpayOrderId = paymentEntity.order_id;
          const razorpayPaymentId = paymentEntity.id;

          const payment = await Payment.findOne({ razorpayOrderId });
          if (payment) {
            payment.status = 'CAPTURED';
            payment.razorpayPaymentId = razorpayPaymentId;
            payment.method = paymentEntity.method || payment.method;
            payment.rawWebhookEventId = eventId;
            await payment.save();

            const order = await Order.findOneAndUpdate(
              { _id: payment.orderId, paymentStatus: { $ne: 'Paid' } },
              {
                $set: {
                  paymentStatus: 'Paid',
                  status: 'Confirmed',
                  paymentMethod: (paymentEntity.method || 'UPI').toUpperCase(),
                },
                $push: {
                  timeline: {
                    status: 'Confirmed',
                    description: `Payment captured via Razorpay Webhook (${paymentEntity.method})`,
                    timestamp: new Date(),
                    color: '#10B981',
                    user: 'Razorpay Webhook',
                  },
                },
              },
              { new: true }
            );

            if (order) {
              console.log(`✅ [Razorpay Webhook] Order #${order._id} confirmed via webhook.`);
              if (order.couponCode) {
                recordCouponUsage({
                  code: order.couponCode,
                  userId: order.userId,
                  orderId: order._id,
                }).catch((err) => console.error('[Coupon] webhook usage record error:', err.message));
              }
              whatsappService.notifyOrderConfirmed(order).catch((err) => {
                console.error('[WhatsApp] notifyOrderConfirmed error:', err.message);
              });
              sendNotification({
                userId: order.userId,
                title: 'Payment Confirmed!',
                message: `Payment of ₹${payment.amount / 100} confirmed for order #${order._id.toString().slice(-6)}.`,
                type: 'payment',
                redirectUrl: `/order_details/${order._id}`,
              }).catch((err) => console.error('[Notification] webhook capture error:', err.message));
            }
          }
        }
        break;
      }

      case 'payment.failed': {
        const paymentEntity = event.payload?.payment?.entity;
        if (paymentEntity) {
          const payment = await Payment.findOne({ razorpayOrderId: paymentEntity.order_id });
          if (payment) {
            payment.status = 'FAILED';
            payment.errorReason = paymentEntity.error_description || 'Payment failed';
            payment.errorCode = paymentEntity.error_code || null;
            payment.rawWebhookEventId = eventId;
            await payment.save();

            await Order.updateOne(
              { _id: payment.orderId, paymentStatus: 'Pending' },
              { $set: { paymentStatus: 'Failed' } }
            );

            console.warn(`⚠️ [Razorpay Webhook] Payment failed for Order #${payment.orderId}: ${paymentEntity.error_description}`);
          }
        }
        break;
      }

      case 'refund.processed': {
        const refundEntity = event.payload?.refund?.entity;
        if (refundEntity) {
          const payment = await Payment.findOne({ razorpayPaymentId: refundEntity.payment_id });
          if (payment) {
            const isFullRefund = Number(refundEntity.amount) >= Number(payment.amount);
            payment.status = isFullRefund ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
            payment.refundStatus = 'PROCESSED';
            payment.refundAmount = Number(refundEntity.amount) / 100;
            payment.refundId = refundEntity.id;
            payment.rawWebhookEventId = eventId;
            await payment.save();

            await Order.updateOne(
              { _id: payment.orderId },
              {
                $set: { paymentStatus: 'Refunded' },
                $push: {
                  timeline: {
                    status: 'Refunded',
                    description: `Refund of ₹${refundEntity.amount / 100} processed via Razorpay (${refundEntity.id})`,
                    timestamp: new Date(),
                    color: '#6B7280',
                    user: 'Razorpay Webhook',
                  },
                },
              }
            );

            console.log(`💸 [Razorpay Webhook] Refund processed for Order #${payment.orderId}: ₹${refundEntity.amount / 100}`);
            sendNotification({
              userId: payment.userId,
              title: 'Refund Processed',
              message: `Refund of ₹${refundEntity.amount / 100} has been processed for your order.`,
              type: 'payment',
              redirectUrl: `/order_details/${payment.orderId}`,
            }).catch((err) => console.error('[Notification] webhook refund error:', err.message));
          }
        }
        break;
      }

      case 'order.paid': {
        console.log(`📦 [Razorpay Webhook] Order paid event received: ${event.payload?.order?.entity?.id}`);
        break;
      }

      default:
        console.log(`ℹ️ [Razorpay Webhook] Unhandled event: ${eventType}`);
    }

    return res.status(200).json({ status: 'success' });
  } catch (error) {
    console.error('❌ [Razorpay Webhook Error]:', error);
    return res.status(500).json({ error: error.message });
  }
};

/**
 * STEP 4: Payment Retry for Unpaid Order
 * POST /api/payments/retry
 */
exports.retryPayment = async (req, res) => {
  // Uses existing createPaymentOrder logic safely
  return exports.createPaymentOrder(req, res);
};

/**
 * STEP 5: Process Refund (Admin or Cancellation)
 * POST /api/payments/refund
 */
exports.refundPayment = async (req, res) => {
  try {
    const { orderId, amount, reason } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required for refund' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const payment = await Payment.findOne({
      orderId: order._id,
      status: 'CAPTURED',
    });

    if (!payment || !payment.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: 'No captured online payment found for this order to refund',
      });
    }

    // Determine refund amount (default to full payment amount)
    const refundAmountInPaise = amount ? Math.round(Number(amount) * 100) : payment.amount;

    const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: refundAmountInPaise,
      notes: {
        reason: reason || 'Customer cancellation',
        orderId: order._id.toString(),
      },
    });

    const isFullRefund = refundAmountInPaise >= payment.amount;
    payment.status = isFullRefund ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    payment.refundStatus = 'PROCESSED';
    payment.refundAmount = refundAmountInPaise / 100;
    payment.refundId = refund.id;
    await payment.save();

    order.paymentStatus = 'Refunded';
    order.timeline.push({
      status: 'Refunded',
      description: `Refund of ₹${refundAmountInPaise / 100} initiated via Razorpay (${refund.id})`,
      timestamp: new Date(),
      color: '#EF4444',
      user: req.user?.email || 'Admin',
    });
    await order.save();

    console.log(`💸 [Razorpay] Refund of ₹${refundAmountInPaise / 100} processed for Order #${orderId}`);

    return res.status(200).json({
      success: true,
      message: `Refund of ₹${refundAmountInPaise / 100} processed successfully`,
      refund,
    });
  } catch (error) {
    console.error('❌ [Razorpay] Refund Error:', error);
    return res.status(500).json({
      success: false,
      message: error?.error?.description || error.message || 'Refund failed',
    });
  }
};

/**
 * STEP 6: Get Customer Payment History
 * GET /api/payments/my-payments
 */
exports.getUserPayments = async (req, res) => {
  try {
    const userId = getUserId(req);
    const payments = await Payment.find({ userId })
      .populate('orderId', 'items totalAmount status paymentStatus shippingAddress createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const syncPendingPaymentsWithRazorpay = async () => {
  try {
    const pendingList = await Payment.find({
      status: { $in: ['CREATED', 'AUTHORIZED'] },
      razorpayOrderId: { $exists: true, $ne: null },
    })
      .sort({ createdAt: -1 })
      .limit(10);

    if (!pendingList.length) return;

    await Promise.allSettled(
      pendingList.map(async (p) => {
        try {
          const rzpRes = await razorpay.orders.fetchPayments(p.razorpayOrderId);
          const items = Array.isArray(rzpRes?.items) ? rzpRes.items : [];
          if (!items.length) return;

          const captured = items.find((i) => i.status === 'captured');
          const refunded = items.find((i) => i.status === 'refunded');
          const failed = items.find((i) => i.status === 'failed');

          if (captured) {
            p.status = 'CAPTURED';
            p.razorpayPaymentId = captured.id;
            p.method = captured.method || p.method;
            await p.save();
            await Order.updateOne(
              { _id: p.orderId },
              {
                $set: {
                  paymentStatus: 'Paid',
                  status: 'Confirmed',
                  paymentMethod: (captured.method || 'RAZORPAY').toUpperCase(),
                },
              }
            );
          } else if (refunded) {
            p.status = 'REFUNDED';
            p.razorpayPaymentId = refunded.id;
            p.refundStatus = 'PROCESSED';
            p.refundAmount = Number(refunded.amount_refunded || refunded.amount || 0) / 100;
            await p.save();
            await Order.updateOne(
              { _id: p.orderId },
              { $set: { paymentStatus: 'Refunded' } }
            );
          } else if (failed) {
            p.status = 'FAILED';
            p.razorpayPaymentId = failed.id;
            p.method = failed.method || p.method;
            p.errorCode = failed.error_code || null;
            p.errorReason = failed.error_description || 'Payment failed at Razorpay';
            await p.save();
            await Order.updateOne(
              { _id: p.orderId, paymentStatus: { $ne: 'Paid' } },
              { $set: { paymentStatus: 'Failed' } }
            );
          }
        } catch {
          // Ignore orders created under older keys or transient network errors
        }
      })
    );
  } catch (err) {
    console.warn('[Razorpay] Pending payment sync warning:', err.message);
  }
};

/**
 * STEP 7: Admin Payment Dashboard & Transactions
 * GET /api/payments/admin/all
 */
exports.getAdminPayments = async (req, res) => {
  try {
    await syncPendingPaymentsWithRazorpay();

    const { status, page = 1, limit = 20, search } = req.query;
    const query = {};

    if (status) {
      query.status = status.toUpperCase();
    }

    if (search) {
      query.$or = [
        { razorpayPaymentId: { $regex: search, $options: 'i' } },
        { razorpayOrderId: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [payments, total, stats] = await Promise.all([
      Payment.find(query)
        .populate('userId', 'firstName lastName name email mobileNo')
        .populate('orderId', 'orderNumber totalAmount status paymentStatus paymentMethod shippingAddress createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Payment.countDocuments(query),
      Payment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    const metrics = {
      capturedCount: 0,
      capturedTotal: 0,
      failedCount: 0,
      refundedCount: 0,
      refundedTotal: 0,
    };

    stats.forEach((item) => {
      if (item._id === 'CAPTURED') {
        metrics.capturedCount = item.count;
        metrics.capturedTotal = item.totalAmount / 100;
      } else if (item._id === 'FAILED') {
        metrics.failedCount = item.count;
      } else if (item._id === 'REFUNDED') {
        metrics.refundedCount = item.count;
        metrics.refundedTotal = item.totalAmount / 100;
      }
    });

    return res.status(200).json({
      success: true,
      payments,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
      metrics,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Aliases for backward compatibility
exports.createOrder = exports.createPaymentOrder;

/**
 * Get live Razorpay refund status for an order (for customer OrderDetails)
 * GET /api/payments/refund-status/:orderId
 */
exports.getOrderRefundStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = getUserId(req);

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const payment = await Payment.findOne({ orderId: order._id }).sort({ createdAt: -1 });
    const isOrderRefunded = String(order.paymentStatus || '').toLowerCase() === 'refunded';

    if (!payment && !isOrderRefunded) {
      return res.status(200).json({
        success: true,
        refund: { hasRefund: false },
      });
    }

    let rzpRefund = null;
    if (payment?.razorpayPaymentId && payment?.refundId) {
      try {
        rzpRefund = await razorpay.payments.fetchRefund(
          payment.razorpayPaymentId,
          payment.refundId
        );
      } catch (rzpErr) {
        console.warn('[Razorpay] fetchRefund warning:', rzpErr?.error?.description || rzpErr.message);
      }
    } else if (payment?.razorpayPaymentId && isOrderRefunded) {
      try {
        const refundsList = await razorpay.payments.fetchMultipleRefund(payment.razorpayPaymentId);
        const items = Array.isArray(refundsList?.items) ? refundsList.items : [];
        if (items.length > 0) {
          rzpRefund = items[0];
          payment.refundId = rzpRefund.id;
        }
      } catch (rzpErr) {
        console.warn('[Razorpay] fetchMultipleRefund warning:', rzpErr?.error?.description || rzpErr.message);
      }
    }

    let refundStatus = payment?.refundStatus || (isOrderRefunded ? 'PROCESSED' : 'NONE');
    let razorpayRefundStatus = rzpRefund?.status || (refundStatus === 'PROCESSED' ? 'processed' : 'pending');

    if (rzpRefund?.status === 'processed' && payment && payment.refundStatus !== 'PROCESSED') {
      payment.refundStatus = 'PROCESSED';
      payment.status = 'REFUNDED';
      await payment.save();
      refundStatus = 'PROCESSED';
    } else if (rzpRefund?.status === 'failed' && payment) {
      payment.refundStatus = 'FAILED';
      await payment.save();
      refundStatus = 'FAILED';
    } else if (rzpRefund?.status === 'pending') {
      refundStatus = 'PENDING';
    }

    const methodRaw = String(payment?.method || order.paymentMethod || 'Card').toUpperCase();
    const speed = rzpRefund?.speed_processed;
    let estimatedTimeline = '5–7 business days (excluding bank holidays)';
    if (speed === 'optimum') {
      estimatedTimeline = 'Instant to 1 business day';
    } else if (methodRaw.includes('UPI')) {
      estimatedTimeline = '1–2 business days (usually within a few hours)';
    } else if (methodRaw.includes('WALLET')) {
      estimatedTimeline = 'Instant to 24 hours';
    }

    const rrn = rzpRefund?.acquirer_data?.rrn || rzpRefund?.acquirer_data?.arn || null;
    const refundAmount =
      rzpRefund?.amount != null
        ? Number(rzpRefund.amount) / 100
        : payment?.refundAmount || order.totalAmount || 0;

    return res.status(200).json({
      success: true,
      refund: {
        hasRefund: isOrderRefunded || refundStatus !== 'NONE',
        orderId: order._id,
        paymentStatus: order.paymentStatus,
        refundStatus,
        razorpayRefundStatus,
        refundId: payment?.refundId || rzpRefund?.id || null,
        rrn,
        amount: refundAmount,
        currency: payment?.currency || 'INR',
        method: methodRaw,
        destination: `Original ${methodRaw} / Bank Account`,
        estimatedTimeline,
        initiatedAt: payment?.updatedAt || order.updatedAt,
        processedAt:
          razorpayRefundStatus === 'processed'
            ? rzpRefund?.created_at
              ? new Date(rzpRefund.created_at * 1000).toISOString()
              : payment?.updatedAt || order.updatedAt
            : null,
      },
    });
  } catch (error) {
    console.error('❌ [Razorpay] Refund status error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Record client-side Razorpay payment.failed event immediately
 * POST /api/payments/failure
 */
exports.recordPaymentFailure = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      error_code,
      error_description,
      method,
    } = req.body;
    const userId = getUserId(req);

    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, message: 'razorpay_order_id is required' });
    }

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id, userId });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (payment.status !== 'CAPTURED' && payment.status !== 'REFUNDED') {
      payment.status = 'FAILED';
      if (razorpay_payment_id) payment.razorpayPaymentId = razorpay_payment_id;
      if (method) payment.method = method;
      payment.errorCode = error_code || payment.errorCode;
      payment.errorReason = error_description || 'Payment failed at gateway';
      await payment.save();

      await Order.updateOne(
        { _id: payment.orderId, paymentStatus: { $ne: 'Paid' } },
        { $set: { paymentStatus: 'Failed' } }
      );
    }

    return res.status(200).json({ success: true, message: 'Payment failure recorded' });
  } catch (error) {
    console.error('❌ [Razorpay] Record Failure Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.sendPaymentLink = async (req, res) => {
  try {
    const { phone, amount, upiId } = req.body;
    const paymentAmount = Math.round((Number(amount) || 1) * 100);

    const response = await razorpay.paymentLink.create({
      amount: paymentAmount,
      currency: 'INR',
      accept_partial: false,
      reference_id: `link_${Date.now().toString().slice(-8)}`,
      description: 'CCTV Shoppee Order Payment',
      customer: {
        contact: phone || '',
      },
      notify: {
        sms: true,
      },
      callback_url: `${process.env.CLIENT_URL || 'https://cctvshoppee.onrender.com'}/orders`,
      callback_method: 'get',
    });

    return res.json({ success: true, paymentLink: response.short_url });
  } catch (error) {
    console.error('Send payment link error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
