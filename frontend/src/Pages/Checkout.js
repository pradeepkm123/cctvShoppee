import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Modal from 'react-modal';
import Supercoin from '../assets/img/super_coin_icon.png';
import { initiateRazorpayPayment } from '../utils/payment';
import './Checkout.css';

Modal.setAppElement('#root');

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartDetails } = location.state || {};
  const {
    cart = [],
    shippingCharges = 0,
    deliveryCharges = 0,
    packagingFee = 0,
    installationFee = 0,
    discount = 0,
    gst = 0,
    totalAmount: initialTotalAmount = 0
  } = cartDetails || {};

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    state: '',
    street: '',
    city: '',
    postcode: '',
  });
  const [errors, setErrors] = useState({});
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('ONLINE');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [useSuperCoins, setUseSuperCoins] = useState(false);
  const [balance, setBalance] = useState(0);
  const [isPlusMember, setIsPlusMember] = useState(false);

  // Fetch SuperCoins balance on component mount
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('https://cctvshoppee.onrender.com/api/supercoins/balance', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setBalance(data.balance);
      } catch (err) {
        toast.error('Failed to fetch SuperCoins balance');
      }
    };
    fetchBalance();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      const price = item.product?.newPrice || item.newPrice || 0;
      return total + price * item.quantity;
    }, 0);
  };

  const calculateOriginalTotal = () => {
    return cart.reduce((total, item) => {
      const regularPrice = Number(item.product?.price || item.price || 0);
      const salePrice = Number(item.product?.newPrice || item.newPrice || 0);
      const effectiveOriginal = regularPrice > salePrice ? regularPrice : salePrice;
      return total + effectiveOriginal * (item.quantity || 1);
    }, 0);
  };

  const calculateSavings = () => {
    const originalTotal = calculateOriginalTotal();
    const currentTotal = calculateTotal();
    const rawSavings = originalTotal > currentTotal ? (originalTotal - currentTotal) + (Number(discount) || 0) : (Number(discount) || 0);
    return Math.max(0, Math.round(rawSavings * 10) / 10);
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
      isValid = false;
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
      isValid = false;
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
      isValid = false;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Valid email is required';
      isValid = false;
    }
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
      isValid = false;
    }
    if (!formData.street.trim()) {
      newErrors.street = 'Street address is required';
      isValid = false;
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
      isValid = false;
    }
    if (!formData.postcode.trim()) {
      newErrors.postcode = 'Postcode is required';
      isValid = false;
    }
    if (!selectedPaymentMethod) {
      newErrors.paymentMethod = 'Please choose a payment method';
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setIsProcessingPayment(true);
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to continue with checkout.');
        setIsProcessingPayment(false);
        return;
      }

      // Step 1: Use SuperCoins (if selected)
      let superCoinsUsed = 0;
      if (useSuperCoins) {
        superCoinsUsed = Math.min(50, balance);
        try {
          const useSuperCoinsRes = await fetch('https://cctvshoppee.onrender.com/api/supercoins/use', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderValue: initialTotalAmount,
              coinsUsed: superCoinsUsed,
            }),
          });
          const useSuperCoinsData = await useSuperCoinsRes.json();
          if (!useSuperCoinsData.success) {
            console.warn('SuperCoins use warning:', useSuperCoinsData.message);
          }
        } catch (scErr) {
          console.warn('SuperCoins error:', scErr);
        }
      }

      const finalTotalAmount = useSuperCoins ? initialTotalAmount - superCoinsUsed : initialTotalAmount;

      // Step 2: Create Order on backend
      const orderItems = cart.map((item) => ({
        productId: item.product?._id || item.productId,
        quantity: item.quantity,
        price: item.product?.newPrice || item.newPrice || 0,
        name: item.product?.name || item.name,
      }));

      const orderRes = await fetch('https://cctvshoppee.onrender.com/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: orderItems,
          totalAmount: finalTotalAmount,
          shippingAddress: {
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
            email: formData.email,
            state: formData.state,
            street: formData.street,
            city: formData.city,
            postcode: formData.postcode,
            country: 'India',
          },
          paymentMethod: selectedPaymentMethod === 'ONLINE' ? 'Card' : 'COD',
          superCoinsUsed,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData) {
        throw new Error(orderData.message || 'Failed to create order');
      }

      const createdOrder = orderData.order || orderData;

      // Step 3: Online Payment via Razorpay vs Cash on Delivery
      if (selectedPaymentMethod === 'ONLINE') {
        await initiateRazorpayPayment({
          orderId: createdOrder._id,
          customerDetails: {
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            email: formData.email,
            phone: formData.phone,
          },
          onSuccess: async (confirmedOrder) => {
            // Earn SuperCoins
            try {
              await fetch('https://cctvshoppee.onrender.com/api/supercoins/earn', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  orderValue: initialTotalAmount,
                  isPlusMember,
                  orderId: confirmedOrder?._id || createdOrder._id,
                }),
              });
            } catch (err) {
              console.error('Error earning SuperCoins:', err);
            }

            // Clear Cart
            try {
              await fetch('https://cctvshoppee.onrender.com/api/cart/clear', {
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
            } catch (err) {
              console.error('Error clearing cart:', err);
            }

            setIsProcessingPayment(false);
            setIsSuccessDialogOpen(true);
          },
          onFailure: (err) => {
            setIsProcessingPayment(false);
            toast.warn('Payment not completed. You can retry from My Orders.');
            navigate('/orders');
          },
          onDismiss: () => {
            setIsProcessingPayment(false);
          },
        });
      } else {
        // Cash on Delivery flow
        toast.success('Order placed successfully with Cash on Delivery!');

        // Earn SuperCoins
        try {
          await fetch('https://cctvshoppee.onrender.com/api/supercoins/earn', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              orderValue: initialTotalAmount,
              isPlusMember,
              orderId: createdOrder._id,
            }),
          });
        } catch (err) {
          console.error('Error earning SuperCoins:', err);
        }

        // Clear Cart
        try {
          await fetch('https://cctvshoppee.onrender.com/api/cart/clear', {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (err) {
          console.error('Error clearing cart:', err);
        }

        setIsProcessingPayment(false);
        setIsSuccessDialogOpen(true);
      }
    } catch (error) {
      console.error('Checkout submit error:', error);
      setIsProcessingPayment(false);
      toast.error(error.message || 'Error creating order. Please try again.');
    }
  };


  const closeSuccessDialog = () => {
    setIsSuccessDialogOpen(false);
    navigate('/orders');
  };

  return (
    <div>
      <Navbar />
      <main>
        {/* Breadcrumb Section */}
        <section className="breadcrumb__area include-bg pt-95 pb-50" data-bg-color="#EFF1F5">
          <div className="container">
            <div className="row">
              <div className="col-xxl-12">
                <div className="breadcrumb__content p-relative z-index-1">
                  <h3 className="breadcrumb__title">Checkout</h3>
                  <div className="breadcrumb__list">
                    <span><a href="/">Home</a></span>
                    <span>Checkout</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Checkout Form and Order Summary */}
        <section className="tp-checkout-area pb-120" data-bg-color="#EFF1F5">
          <div className="container">
            <div className="row">
              {/* Billing Details Form */}
              <div className="col-lg-7">
                <div className="tp-checkout-bill-area">
                  <h3 className="tp-checkout-bill-title">Billing Details</h3>
                  <div className="tp-checkout-bill-form">
                    <form onSubmit={handleSubmit}>
                      <div className="tp-checkout-bill-inner">
                        <div className="row">
                          {/* First Name */}
                          <div className="col-md-6">
                            <div className="tp-checkout-input">
                              <label>First Name <span>*</span></label>
                              <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="First Name"
                              />
                              {errors.firstName && <p style={{ color: 'red' }}>{errors.firstName}</p>}
                            </div>
                          </div>
                          {/* Last Name */}
                          <div className="col-md-6">
                            <div className="tp-checkout-input">
                              <label>Last Name <span>*</span></label>
                              <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Last Name"
                              />
                              {errors.lastName && <p style={{ color: 'red' }}>{errors.lastName}</p>}
                            </div>
                          </div>
                          {/* Company Name (Optional) */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Company name (optional)</label>
                              <input type="text" placeholder="Example LTD." />
                            </div>
                          </div>
                          {/* Country */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Country</label>
                              <input type="text" placeholder="India" readOnly />
                            </div>
                          </div>
                          {/* Street Address */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Street address <span>*</span></label>
                              <input
                                type="text"
                                name="street"
                                value={formData.street}
                                onChange={handleChange}
                                placeholder="House number and street name"
                              />
                              {errors.street && <p style={{ color: 'red' }}>{errors.street}</p>}
                            </div>
                            <div className="tp-checkout-input">
                              <input type="text" placeholder="Apartment, suite, unit, etc. (optional)" />
                            </div>
                          </div>
                          {/* City */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Town / City <span>*</span></label>
                              <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                placeholder=""
                              />
                              {errors.city && <p style={{ color: 'red' }}>{errors.city}</p>}
                            </div>
                          </div>
                          {/* State */}
                          <div className="col-md-6">
                            <div className="tp-checkout-input">
                              <label>State <span>*</span></label>
                              <select
                                name="state"
                                value={formData.state}
                                onChange={handleChange}
                                className="form-select"
                              >
                                <option value="">Select State</option>
                                <option value="Andhra Pradesh">Andhra Pradesh</option>
                                <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                                <option value="Assam">Assam</option>
                                <option value="Bihar">Bihar</option>
                                <option value="Chhattisgarh">Chhattisgarh</option>
                                <option value="Goa">Goa</option>
                                <option value="Gujarat">Gujarat</option>
                                <option value="Haryana">Haryana</option>
                                <option value="Himachal Pradesh">Himachal Pradesh</option>
                                <option value="Jharkhand">Jharkhand</option>
                                <option value="Karnataka">Karnataka</option>
                                <option value="Kerala">Kerala</option>
                                <option value="Madhya Pradesh">Madhya Pradesh</option>
                                <option value="Maharashtra">Maharashtra</option>
                                <option value="Manipur">Manipur</option>
                                <option value="Meghalaya">Meghalaya</option>
                                <option value="Mizoram">Mizoram</option>
                                <option value="Nagaland">Nagaland</option>
                                <option value="Odisha">Odisha</option>
                                <option value="Punjab">Punjab</option>
                                <option value="Rajasthan">Rajasthan</option>
                                <option value="Sikkim">Sikkim</option>
                                <option value="Tamil Nadu">Tamil Nadu</option>
                                <option value="Telangana">Telangana</option>
                                <option value="Tripura">Tripura</option>
                                <option value="Uttar Pradesh">Uttar Pradesh</option>
                                <option value="Uttarakhand">Uttarakhand</option>
                                <option value="West Bengal">West Bengal</option>
                                <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                                <option value="Chandigarh">Chandigarh</option>
                                <option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option>
                                <option value="Lakshadweep">Lakshadweep</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Puducherry">Puducherry</option>
                                <option value="Ladakh">Ladakh</option>
                                <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                              </select>
                              {errors.state && <p style={{ color: 'red' }}>{errors.state}</p>}
                            </div>
                          </div>
                          {/* Postcode */}
                          <div className="col-md-6">
                            <div className="tp-checkout-input">
                              <label>Postcode / ZIP <span>*</span></label>
                              <input
                                type="text"
                                name="postcode"
                                value={formData.postcode}
                                onChange={handleChange}
                                placeholder="PinCode"
                              />
                              {errors.postcode && <p style={{ color: 'red' }}>{errors.postcode}</p>}
                            </div>
                          </div>
                          {/* Phone */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Phone <span>*</span></label>
                              <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder=""
                              />
                              {errors.phone && <p style={{ color: 'red' }}>{errors.phone}</p>}
                            </div>
                          </div>
                          {/* Email */}
                          <div className="col-md-12">
                            <div className="tp-checkout-input">
                              <label>Email address <span>*</span></label>
                              <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder=""
                              />
                              {errors.email && <p style={{ color: 'red' }}>{errors.email}</p>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

              {/* Order Summary & Payment Section */}
              <div className="col-lg-5">
                <div className="checkout-card" style={{ position: 'sticky', top: '100px' }}>
                  <div className="checkout-card-header">
                    <h3 className="checkout-card-title">
                      <i className="las la-shopping-bag" style={{ color: '#2874F0', fontSize: '22px' }}></i>
                      Order Summary
                    </h3>
                    <span className="badge bg-light text-dark border px-2 py-1" style={{ fontSize: '12px' }}>
                      {cart.length} {cart.length === 1 ? 'Item' : 'Items'}
                    </span>
                  </div>

                  <div className="checkout-card-body">
                    {/* Item list */}
                    <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '16px', paddingRight: '4px' }}>
                      {cart.map((item, index) => (
                        <div key={index} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                          <div style={{ maxWidth: '70%' }}>
                            <p className="mb-0 fw-semibold text-truncate" style={{ fontSize: '14px', color: '#1a1a1a' }}>
                              {item.product?.name || item.name}
                            </p>
                            <small className="text-muted">Qty: {item.quantity}</small>
                          </div>
                          <span className="fw-bold" style={{ fontSize: '14px', color: '#1a1a1a' }}>
                            ₹{((item.product?.newPrice || item.newPrice || 0) * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Breakdown */}
                    <div className="order-summary-item">
                      <span>Subtotal</span>
                      <span className="fw-semibold">₹{calculateTotal().toLocaleString('en-IN')}</span>
                    </div>

                    {shippingCharges > 0 && (
                      <div className="order-summary-item">
                        <span>Shipping Charges</span>
                        <span className="fw-semibold">₹{shippingCharges}</span>
                      </div>
                    )}

                    {discount > 0 && (
                      <div className="order-summary-item" style={{ color: '#2b8a3e' }}>
                        <span>Special Discount</span>
                        <span className="fw-bold">-₹{Number(discount).toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {deliveryCharges > 0 && (
                      <div className="order-summary-item">
                        <span>Delivery Charges</span>
                        <span className="fw-semibold">₹{deliveryCharges}</span>
                      </div>
                    )}

                    {packagingFee > 0 && (
                      <div className="order-summary-item">
                        <span>Secured Packaging</span>
                        <span className="fw-semibold">₹{packagingFee}</span>
                      </div>
                    )}

                    {installationFee > 0 && (
                      <div className="order-summary-item">
                        <span>Installation Fee</span>
                        <span className="fw-semibold">₹{installationFee}</span>
                      </div>
                    )}

                    {gst > 0 && (
                      <div className="order-summary-item">
                        <span>GST (18%)</span>
                        <span className="fw-semibold">₹{gst.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {/* Show savings only when genuine positive savings exist */}
                    {calculateSavings() > 0 && (
                      <div className="savings-highlight">
                        <i className="las la-tag text-success fs-5"></i>
                        <span>You are saving ₹{calculateSavings().toLocaleString('en-IN')} on this order!</span>
                      </div>
                    )}

                    {/* SuperCoins Box */}
                    <div className="supercoins-box">
                      <div className="supercoins-header">
                        <div className="supercoins-title">
                          <img src={Supercoin} alt="SuperCoins" width={18} height={18} />
                          <span>Pay with SuperCoins</span>
                          <span className="supercoins-balance-pill">
                            ⚡ {balance} Available
                          </span>
                        </div>
                        <button
                          type="button"
                          className="toggle-switchs"
                          onClick={() => setUseSuperCoins(!useSuperCoins)}
                          aria-label="Toggle SuperCoins"
                          style={{
                            backgroundColor: useSuperCoins ? '#2874F0' : '#ced4da',
                            borderRadius: '20px',
                            width: '42px',
                            height: '22px',
                            position: 'relative',
                            cursor: 'pointer',
                            border: 'none',
                            transition: 'background-color 0.2s',
                          }}
                        >
                          <div
                            style={{
                              width: '16px',
                              height: '16px',
                              backgroundColor: 'white',
                              borderRadius: '50%',
                              position: 'absolute',
                              top: '3px',
                              left: useSuperCoins ? '23px' : '3px',
                              transition: 'left 0.2s',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                            }}
                          />
                        </button>
                      </div>
                      {useSuperCoins ? (
                        <div className="mt-2 text-success small fw-semibold d-flex align-items-center gap-1">
                          <i className="las la-check-circle fs-6"></i>
                          Applying {Math.min(50, balance)} SuperCoins (₹{Math.min(50, balance)} Discount)
                        </div>
                      ) : (
                        <div className="mt-2 text-muted small">
                          Earn {isPlusMember ? Math.min(Math.floor(initialTotalAmount / 100) * 4, 100) : Math.min(Math.floor(initialTotalAmount / 100) * 2, 50)} SuperCoins on this purchase!
                        </div>
                      )}
                    </div>

                    {/* Grand Total */}
                    <div className="order-summary-item total-row">
                      <span>Total Payable</span>
                      <span style={{ color: '#2874F0' }}>
                        ₹{(useSuperCoins ? initialTotalAmount - Math.min(50, balance) : initialTotalAmount).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <hr className="my-4" />

                    {/* Payment Method Selector */}
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <h4 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#1a1a1a' }}>
                          Select Payment Method
                        </h4>
                        <span className="badge bg-success bg-opacity-10 text-success border border-success border-opacity-25 py-1 px-2" style={{ fontSize: '11px' }}>
                          <i className="las la-shield-alt me-1"></i>100% Safe
                        </span>
                      </div>

                      {errors.paymentMethod && <p className="text-danger small mb-2">{errors.paymentMethod}</p>}

                      <div className="payment-methods-wrapper">
                        {/* Option 1: Razorpay Online Payment */}
                        <div
                          className={`payment-method-card ${selectedPaymentMethod === 'ONLINE' ? 'active' : ''}`}
                          onClick={() => setSelectedPaymentMethod('ONLINE')}
                        >
                          <div className="payment-method-top">
                            <div className="payment-method-left">
                              <div className="custom-radio">
                                <div className="custom-radio-inner"></div>
                              </div>
                              <span className="payment-method-title">
                                Online Payment (Razorpay)
                              </span>
                            </div>
                            <span className="payment-method-badge badge-instant">
                              ⚡ Instant & Secure
                            </span>
                          </div>
                          <div className="payment-method-desc">
                            Pay securely via UPI, Cards, Net Banking, or Digital Wallets with zero extra fee.
                          </div>
                          <div className="payment-method-icons">
                            <span className="pay-badge-pill">UPI / QR</span>
                            <span className="pay-badge-pill">GPay</span>
                            <span className="pay-badge-pill">PhonePe</span>
                            <span className="pay-badge-pill">Paytm</span>
                            <span className="pay-badge-pill">Cards</span>
                            <span className="pay-badge-pill">Net Banking</span>
                          </div>
                        </div>

                        {/* Option 2: Cash On Delivery */}
                        <div
                          className={`payment-method-card ${selectedPaymentMethod === 'COD' ? 'active' : ''}`}
                          onClick={() => setSelectedPaymentMethod('COD')}
                        >
                          <div className="payment-method-top">
                            <div className="payment-method-left">
                              <div className="custom-radio">
                                <div className="custom-radio-inner"></div>
                              </div>
                              <span className="payment-method-title">
                                Cash on Delivery (COD)
                              </span>
                            </div>
                            <span className="payment-method-badge badge-cod">
                              Pay at Doorstep
                            </span>
                          </div>
                          <div className="payment-method-desc">
                            Pay in cash to courier agent when your CCTV products are delivered.
                          </div>
                        </div>
                      </div>

                      {/* Pay CTA Button */}
                      <div className="mt-4">
                        <button
                          type="button"
                          className="btn-checkout-pay"
                          onClick={handleSubmit}
                          disabled={isProcessingPayment}
                        >
                          {isProcessingPayment ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                              Processing Order...
                            </>
                          ) : selectedPaymentMethod === 'ONLINE' ? (
                            <>
                              <i className="las la-lock fs-5"></i>
                              Pay ₹{(useSuperCoins ? initialTotalAmount - Math.min(50, balance) : initialTotalAmount).toLocaleString('en-IN')} with Razorpay
                            </>
                          ) : (
                            <>
                              <i className="las la-truck fs-5"></i>
                              Place Cash on Delivery Order (₹{(useSuperCoins ? initialTotalAmount - Math.min(50, balance) : initialTotalAmount).toLocaleString('en-IN')})
                            </>
                          )}
                        </button>

                        <div className="security-footer-badge">
                          <i className="las la-shield-alt text-success fs-6"></i>
                          <span>256-Bit SSL Encryption | Powered by Razorpay</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Success Modal */}
        <Modal
          isOpen={isSuccessDialogOpen}
          onRequestClose={closeSuccessDialog}
          contentLabel="Order Success"
          style={{
            overlay: {
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
            content: {
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
              textAlign: 'center',
              padding: '40px 30px 30px',
              maxWidth: '380px',
              width: '100%',
              position: 'relative',
              margin: 'auto',
              border: 'none',
            },
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              background: '#28a745',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '-80px 120px 30px',
              boxShadow: '0 4px 12px rgba(40, 167, 69, 0.3)',
              position: 'fixed',
              zIndex: 1,
            }}
          >
            <i className="las la-check-circle" style={{ color: 'white', fontSize: '50px', fontWeight: 'bold' }}></i>
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: 600, color: '#333', margin: '20px', lineHeight: 1.2 }}>
            Congratulations
          </h2>
          <p style={{ fontSize: '16px', color: '#6c757d', marginBottom: '30px', lineHeight: 1.5 }}>
            Your order has been placed successfully!
          </p>
          <button
            onClick={closeSuccessDialog}
            style={{
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '14px 0',
              fontSize: '16px',
              fontWeight: 600,
              width: '100%',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#218838';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(40, 167, 69, 0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#28a745';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            Done
          </button>
        </Modal>
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default Checkout;
