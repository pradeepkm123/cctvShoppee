// utils/payment.js
import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE = process.env.REACT_APP_API_BASE
  ? `${process.env.REACT_APP_API_BASE}/api`
  : 'https://cctvshoppee.onrender.com/api';

/**
 * Dynamically load Razorpay SDK script
 */
export const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load Razorpay Checkout script');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Initiate Razorpay Checkout for an existing Order
 *
 * @param {Object} options
 * @param {string} options.orderId - MongoDB Order ID
 * @param {Object} [options.customerDetails] - Customer info { name, email, phone }
 * @param {Function} options.onSuccess - Callback on payment confirmation (order) => void
 * @param {Function} [options.onFailure] - Callback on payment error (error) => void
 * @param {Function} [options.onDismiss] - Callback when customer closes modal
 */
export const initiateRazorpayPayment = async ({
  orderId,
  customerDetails = {},
  onSuccess,
  onFailure,
  onDismiss,
}) => {
  try {
    const isLoaded = await loadRazorpay();
    if (!isLoaded) {
      toast.error('Unable to connect to Razorpay payment gateway. Please check your internet connection.');
      if (onFailure) onFailure(new Error('Gateway script failed to load'));
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please log in to continue with payment.');
      if (onFailure) onFailure(new Error('Authentication token missing'));
      return;
    }

    // Step 1: Request backend to create Razorpay Order
    const { data } = await axios.post(
      `${API_BASE}/payments/create-order`,
      { orderId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!data.success || !data.razorpayOrderId) {
      throw new Error(data.message || 'Could not generate payment order');
    }

    // Step 2: Configure Razorpay Checkout options
    const options = {
      key: data.key || process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: data.amount,
      currency: data.currency || 'INR',
      name: 'CCTV SHOPPEE',
      description: `Order Payment #${String(orderId).slice(-6).toUpperCase()}`,
      image: 'https://cctvshoppee.onrender.com/uploads/logo.png',
      order_id: data.razorpayOrderId,
      prefill: {
        name: customerDetails.name || `${customerDetails.firstName || ''} ${customerDetails.lastName || ''}`.trim() || '',
        email: customerDetails.email || '',
        contact: customerDetails.phone || '',
      },
      notes: {
        store: 'CCTV Shoppee',
        orderId: String(orderId),
      },
      theme: {
        color: '#2874F0', // Flipkart Brand Blue
      },
      modal: {
        ondismiss: function () {
          console.log('Customer dismissed Razorpay payment modal');
          toast.info('Payment was cancelled. You can retry anytime.');
          if (onDismiss) onDismiss();
        },
      },
      handler: async function (response) {
        try {
          toast.info('Verifying payment with secure server...');

          // Step 3: Verify signature on backend
          const verifyRes = await axios.post(
            `${API_BASE}/payments/verify`,
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (verifyRes.data.success) {
            toast.success('Payment verified successfully! 🎉');
            if (onSuccess) {
              onSuccess(verifyRes.data.order);
            }
          } else if (verifyRes.status === 202) {
            toast.warn('Payment authorized! Awaiting bank settlement.');
            if (onSuccess) {
              onSuccess(verifyRes.data.order || { _id: orderId });
            }
          } else {
            throw new Error(verifyRes.data.message || 'Verification could not be confirmed');
          }
        } catch (verifyErr) {
          console.error('Payment verification error:', verifyErr);
          const errorMsg =
            verifyErr.response?.data?.message ||
            verifyErr.message ||
            'Payment verification failed. Please check order status.';
          toast.error(errorMsg);
          if (onFailure) onFailure(verifyErr);
        }
      },
    };

    const razorpayInstance = new window.Razorpay(options);

    razorpayInstance.on('payment.failed', async function (failResponse) {
      console.error('Razorpay payment failed:', failResponse.error);
      const desc = failResponse.error?.description || 'Payment was declined by bank.';
      toast.error(`Payment Failed: ${desc}`);

      try {
        await axios.post(
          `${API_BASE}/payments/failure`,
          {
            razorpay_order_id: failResponse.error?.metadata?.order_id || data.razorpayOrderId,
            razorpay_payment_id: failResponse.error?.metadata?.payment_id || null,
            error_code: failResponse.error?.code || null,
            error_description: desc,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (recordErr) {
        console.error('Failed to record payment failure:', recordErr);
      }

      if (onFailure) onFailure(failResponse.error);
    });

    razorpayInstance.open();
  } catch (error) {
    console.error('Error initiating Razorpay payment:', error);
    const msg = error.response?.data?.message || error.message || 'Failed to initiate payment';
    toast.error(msg);
    if (onFailure) onFailure(error);
  }
};
