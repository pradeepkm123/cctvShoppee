import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Modal from 'react-modal';
import Supercoin from '../assets/img/super_coin_icon.png';
import { initiateRazorpayPayment } from '../utils/payment';
import CouponTicketCard from '../Components/CouponTicketCard';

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

  // Coupon states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showAvailableCoupons, setShowAvailableCoupons] = useState(false);

  // Fetch SuperCoins balance & eligible coupons on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const fetchBalance = async () => {
      try {
        const response = await fetch('https://cctvshoppee.onrender.com/api/supercoins/balance', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        setBalance(data.balance || 0);
      } catch (err) {
        toast.error('Failed to fetch SuperCoins balance');
      }
    };

    const fetchAvailableCoupons = async () => {
      try {
        const response = await fetch('https://cctvshoppee.onrender.com/api/coupons/available', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data?.success && Array.isArray(data.coupons)) {
          setAvailableCoupons(data.coupons);
        }
      } catch (err) {
        console.error('Failed to load available coupons:', err);
      }
    };

    fetchBalance();
    fetchAvailableCoupons();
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
      const originalPrice = item.product?.price || item.price || 0;
      return total + originalPrice * item.quantity;
    }, 0);
  };

  const calculateSavings = () => {
    const originalTotal = calculateOriginalTotal();
    const discountedTotal = calculateTotal();
    const couponSaving = appliedCoupon ? Number(appliedCoupon.discountAmount) || 0 : 0;
    return Math.round((originalTotal - discountedTotal + discount + couponSaving) * 100) / 100;
  };

  const superCoinsDiscount = useSuperCoins ? Math.min(50, balance) : 0;
  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discountAmount) || 0 : 0;
  const finalPayableAmount = Math.max(
    1,
    Math.round((initialTotalAmount - superCoinsDiscount - couponDiscount) * 100) / 100
  );

  const handleApplyCoupon = async (overrideCode) => {
    const codeToApply = String(overrideCode ?? couponInput).trim().toUpperCase();
    if (!codeToApply) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please log in to apply a coupon');
      return;
    }

    setApplyingCoupon(true);
    setCouponError('');
    try {
      const subtotalForCoupon = calculateTotal() || initialTotalAmount;
      const response = await fetch('https://cctvshoppee.onrender.com/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: codeToApply,
          orderSubtotal: subtotalForCoupon,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        const errMsg = data?.message || 'Invalid or ineligible coupon code';
        setAppliedCoupon(null);
        setCouponError(errMsg);
        toast.error(errMsg);
        return;
      }

      setAppliedCoupon(data);
      setCouponInput(data.code);
      setShowAvailableCoupons(false);
      toast.success(data.message || `Coupon "${data.code}" applied!`);
    } catch (err) {
      const errMsg = 'Unable to validate coupon right now. Please try again.';
      setCouponError(errMsg);
      toast.error(errMsg);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
    toast.info('Coupon removed');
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
          couponCode: appliedCoupon ? appliedCoupon.code : null,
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
      <style>{`
        @media (min-width: 992px) {
          .tp-checkout-area {
            overflow-x: clip;
          }
          .checkout-split-row {
            align-items: flex-start;
          }
          .checkout-left-fixed {
            position: sticky;
            top: 90px;
          }
          .checkout-right-scroll {
            position: sticky;
            top: 90px;
            max-height: calc(100vh - 120px);
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            scrollbar-color: #cbd5e1 transparent;
          }
          .checkout-right-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .checkout-right-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .checkout-right-scroll::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 999px;
          }
          .checkout-right-scroll::-webkit-scrollbar-thumb:hover {
            background-color: #94a3b8;
          }
        }
      `}</style>
      <Navbar />
      <main>
        {/* Breadcrumb Section */}
        <section
          className="breadcrumb__area include-bg"
          data-bg-color="#EFF1F5"
          style={{ paddingTop: '40px', paddingBottom: '24px' }}
        >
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
        <section
          className="tp-checkout-area"
          data-bg-color="#EFF1F5"
          style={{ paddingBottom: '50px' }}
        >
          <div className="container">
            <div className="row checkout-split-row">
              {/* Billing Details Form */}
              <div className="col-lg-7 checkout-left-fixed">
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

              {/* Order Summary */}
              <div className="col-lg-5">
                <div className="tp-checkout-place white-bg checkout-right-scroll">
                  <h3 className="tp-checkout-place-title">Your Order</h3>
                  <div className="tp-order-info-list">
                    <ul>
                      <li className="tp-order-info-list-header">
                        <h4>Product</h4>
                        <h4>Total</h4>
                      </li>
                      {cart.map((item, index) => (
                        <li key={index} className="tp-order-info-list-desc">
                          <p>{item.product.name} <span> x {item.quantity}</span></p>
                          <span>₹{item.product.newPrice * item.quantity}</span>
                        </li>
                      ))}
                      <li className="tp-order-info-list-subtotal">
                        <span>Subtotal</span>
                        <span>₹{calculateTotal()}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>Shipping Charges</p>
                        <span>₹{shippingCharges}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>Discount</p>
                        <span>-₹{discount}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>Delivery Charges</p>
                        <span>₹{deliveryCharges}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>Secured Packaging Fee</p>
                        <span>₹{packagingFee}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>Installation Fee</p>
                        <span>₹{installationFee}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p>GST (18%)</p>
                        <span>₹{gst}</span>
                      </li>
                      <li className="tp-order-info-list-desc">
                        <p className="savemoney">You will save on this Order</p>
                        <span className="savemoney">₹{calculateSavings()}</span>
                      </li>
                      {/* SuperCoins Section */}
                      <div className="payment-container py-3 mt-3">
                        <div className="payment-header">
                          <div className="payment-info">
                            <h6 className="payment-title">Pay Using SuperCoins</h6>
                            <div className="balance-section">
                              <p className="balance-label">Balance:</p>
                              <div className="coin-icon">
                                <img src={Supercoin} alt="SuperCoins" width={15} />
                              </div>
                              <span className="balance-amount">{balance}</span>
                            </div>
                          </div>
                          <div className="toggle-container">
                            <button
                              className="toggle-switchs"
                              onClick={() => setUseSuperCoins(!useSuperCoins)}
                              style={{
                                backgroundColor: useSuperCoins ? '#28a745' : '#ccc',
                                borderRadius: '20px',
                                width: '40px',
                                height: '20px',
                                position: 'relative',
                                cursor: 'pointer',
                                border: 'none',
                              }}
                            >
                              <div
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  backgroundColor: 'white',
                                  borderRadius: '50%',
                                  position: 'absolute',
                                  top: '2px',
                                  left: useSuperCoins ? '22px' : '2px',
                                  transition: 'left 0.3s',
                                }}
                              />
                            </button>
                          </div>
                        </div>
                        <div className="savings-section">
                          {useSuperCoins ? (
                            <>
                              <p className="savings-text">
                                <i className="las la-check" id="tick"></i>
                                <span className="savings-amount">
                                  You will save {Math.min(50, balance)} using {Math.min(50, balance)} coins
                                </span>
                              </p>
                              <button className="manage-btn" onClick={() => alert('Manage coins')}>
                                Manage
                              </button>
                            </>
                          ) : (
                            <p className="savings-text">SuperCoins not applied</p>
                          )}
                        </div>
                        <p className="earn-text">
                          You will earn{' '}
                          {isPlusMember
                            ? Math.min(Math.floor(initialTotalAmount / 100) * 4, 100)
                            : Math.min(Math.floor(initialTotalAmount / 100) * 2, 50)}{' '}
                          SuperCoins for this order!
                        </p>
                      </div>
                      {/* Apply Coupon Box (Flipkart-style) */}
                      <div
                        style={{
                          margin: '14px 0',
                          padding: '14px',
                          backgroundColor: '#F8FAFC',
                          borderRadius: '10px',
                          border: '1px dashed #CBD5E1',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <span style={{ fontWeight: 700, fontSize: '14px', color: '#1E293B' }}>
                            <i className="las la-tag" style={{ color: '#2874F0', marginRight: '6px', fontSize: '17px' }}></i>
                            Apply Coupon
                          </span>
                          {availableCoupons.length > 0 && !appliedCoupon && (
                            <button
                              type="button"
                              onClick={() => setShowAvailableCoupons((prev) => !prev)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#2874F0',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            >
                              {showAvailableCoupons ? 'Hide Coupons' : `View Coupons (${availableCoupons.length})`}
                            </button>
                          )}
                        </div>

                        {appliedCoupon ? (
                          <div>
                            <div
                              style={{
                                fontSize: '13px',
                                fontWeight: 700,
                                color: '#1F2937',
                                marginBottom: '8px',
                              }}
                            >
                              Applied coupon
                            </div>
                            <CouponTicketCard
                              code={appliedCoupon.code}
                              stubLabel={
                                appliedCoupon.discountType === 'percentage'
                                  ? `${appliedCoupon.discountValue}% OFF`
                                  : `₹${appliedCoupon.discountValue} OFF`
                              }
                              highlightText={`Save ₹${appliedCoupon.discountAmount} on this order!`}
                              description={
                                appliedCoupon.description ||
                                `Use code ${appliedCoupon.code} & get ${
                                  appliedCoupon.discountType === 'percentage'
                                    ? `${appliedCoupon.discountValue}%`
                                    : `Flat ₹${appliedCoupon.discountValue}`
                                } off${
                                  appliedCoupon.minimumOrderAmount > 0
                                    ? ` on orders above ₹${appliedCoupon.minimumOrderAmount}`
                                    : ''
                                }.`
                              }
                              moreDetails={[
                                `Minimum order amount: ₹${appliedCoupon.minimumOrderAmount || 0}`,
                                appliedCoupon.maximumDiscount
                                  ? `Maximum discount capped at ₹${appliedCoupon.maximumDiscount}`
                                  : null,
                                `Instant discount applied: ₹${appliedCoupon.discountAmount}`,
                              ].filter(Boolean)}
                              actionLabel="REMOVE"
                              onAction={handleRemoveCoupon}
                              notchColor="#F8FAFC"
                              compact
                            />
                          </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Enter Coupon Code (e.g. WELCOME100)"
                                value={couponInput}
                                onChange={(e) => {
                                  setCouponInput(e.target.value.toUpperCase());
                                  if (couponError) setCouponError('');
                                }}
                                style={{ textTransform: 'uppercase', fontWeight: 600 }}
                              />
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={() => handleApplyCoupon()}
                                disabled={applyingCoupon}
                                style={{ backgroundColor: '#2874F0', borderColor: '#2874F0', minWidth: '80px', fontWeight: 600 }}
                              >
                                {applyingCoupon ? '...' : 'Apply'}
                              </button>
                            </div>
                            {couponError && (
                              <p style={{ color: '#DC2626', fontSize: '12px', margin: '6px 0 0', fontWeight: 600 }}>
                                {couponError}
                              </p>
                            )}
                          </>
                        )}

                        {showAvailableCoupons && availableCoupons.length > 0 && !appliedCoupon && (
                          <div style={{ marginTop: '14px' }}>
                            <div
                              style={{
                                fontSize: '13px',
                                fontWeight: 700,
                                color: '#1F2937',
                                marginBottom: '8px',
                              }}
                            >
                              More offers
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto', paddingRight: '2px' }}>
                              {availableCoupons.map((c) => {
                                const orderSub = calculateTotal();
                                let estSaving =
                                  c.discountType === 'percentage'
                                    ? (orderSub * Number(c.discountValue)) / 100
                                    : Number(c.discountValue);
                                if (c.maximumDiscount && Number(c.maximumDiscount) > 0) {
                                  estSaving = Math.min(estSaving, Number(c.maximumDiscount));
                                }
                                estSaving = Math.round(estSaving * 100) / 100;
                                const isEligible = orderSub >= (c.minimumOrderAmount || 0);

                                return (
                                  <CouponTicketCard
                                    key={c.code}
                                    code={c.code}
                                    stubLabel={
                                      c.discountType === 'percentage'
                                        ? `${c.discountValue}% OFF`
                                        : `₹${c.discountValue} OFF`
                                    }
                                    highlightText={
                                      isEligible
                                        ? `Save ₹${estSaving} on this order!`
                                        : `Add ₹${Math.ceil((c.minimumOrderAmount || 0) - orderSub)} more to save up to ₹${estSaving}!`
                                    }
                                    description={
                                      c.title && c.title !== c.code
                                        ? c.title
                                        : `Use code ${c.code} & get ${
                                            c.discountType === 'percentage'
                                              ? `${c.discountValue}%`
                                              : `Flat ₹${c.discountValue}`
                                          } off${
                                            c.minimumOrderAmount > 0
                                              ? ` on orders above ₹${c.minimumOrderAmount}`
                                              : ''
                                          }.`
                                    }
                                    moreDetails={[
                                      `Minimum order: ₹${c.minimumOrderAmount || 0}`,
                                      c.maximumDiscount ? `Max discount: ₹${c.maximumDiscount}` : null,
                                    ].filter(Boolean)}
                                    actionLabel="APPLY"
                                    onAction={() => handleApplyCoupon(c.code)}
                                    notchColor="#F8FAFC"
                                    compact
                                  />
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {appliedCoupon && (
                        <li className="tp-order-info-list-desc">
                          <p style={{ color: '#16A34A', fontWeight: 600 }}>
                            Coupon Discount ({appliedCoupon.code})
                          </p>
                          <span style={{ color: '#16A34A', fontWeight: 700 }}>
                            -₹{couponDiscount}
                          </span>
                        </li>
                      )}

                      {/* Total Amount */}
                      <li className="tp-order-info-list-total">
                        <span>Total</span>
                        <span>₹{finalPayableAmount}</span>
                      </li>
                    </ul>
                  </div>
                  <hr />
                  {/* Payment Methods */}
                  <div className="tp-checkout-payment">
                    <h3 className="tp-checkout-place-title mb-20" style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                      Select Payment Method
                    </h3>
                    {errors.paymentMethod && (
                      <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px', fontWeight: 600 }}>
                        {errors.paymentMethod}
                      </p>
                    )}

                    {/* Online Payment (UPI / Cards / Net Banking) */}
                    <div
                      className="tp-checkout-payment-item mb-3"
                      style={{
                        cursor: 'pointer',
                        padding: '16px 18px',
                        borderRadius: '12px',
                        transition: 'all 0.25s ease',
                        border: selectedPaymentMethod === 'ONLINE' ? '2px solid #2874F0' : '1px solid #e5e7eb',
                        backgroundColor: selectedPaymentMethod === 'ONLINE' ? '#f4f8ff' : '#ffffff',
                        boxShadow: selectedPaymentMethod === 'ONLINE' ? '0 4px 12px rgba(40, 116, 240, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                      }}
                      onClick={() => setSelectedPaymentMethod('ONLINE')}
                    >
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                          <div
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              border: selectedPaymentMethod === 'ONLINE' ? '6px solid #2874F0' : '2px solid #9ca3af',
                              backgroundColor: '#ffffff',
                              marginRight: '14px',
                              flexShrink: 0,
                              transition: 'all 0.2s',
                            }}
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2">
                              <span style={{ fontSize: '16px', fontWeight: 700, color: '#1f2937' }}>
                                Online Payment
                              </span>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  color: '#2874F0',
                                  backgroundColor: '#e0edff',
                                  padding: '3px 8px',
                                  borderRadius: '20px',
                                  letterSpacing: '0.3px',
                                }}
                              >
                                ⚡ FAST & SECURE
                              </span>
                            </div>
                            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280', lineHeight: 1.4 }}>
                              UPI (Google Pay, PhonePe, Paytm, BHIM), Credit / Debit Cards & Net Banking
                            </p>
                          </div>
                        </div>
                      </div>

                      {selectedPaymentMethod === 'ONLINE' && (
                        <div
                          style={{
                            marginTop: '12px',
                            paddingTop: '10px',
                            borderTop: '1px dashed #bfdbfe',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '8px',
                          }}
                        >
                          <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>
                            <i className="las la-shield-alt" style={{ fontSize: '16px', marginRight: '4px' }}></i>
                            100% Safe & Bank Grade 256-bit Encrypted
                          </span>
                          <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: 500 }}>
                            Instant Order Confirmation
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Cash On Delivery (COD) */}
                    <div
                      className="tp-checkout-payment-item mb-4"
                      style={{
                        cursor: 'pointer',
                        padding: '16px 18px',
                        borderRadius: '12px',
                        transition: 'all 0.25s ease',
                        border: selectedPaymentMethod === 'COD' ? '2px solid #2874F0' : '1px solid #e5e7eb',
                        backgroundColor: selectedPaymentMethod === 'COD' ? '#f4f8ff' : '#ffffff',
                        boxShadow: selectedPaymentMethod === 'COD' ? '0 4px 12px rgba(40, 116, 240, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                      }}
                      onClick={() => setSelectedPaymentMethod('COD')}
                    >
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                          <div
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              border: selectedPaymentMethod === 'COD' ? '6px solid #2874F0' : '2px solid #9ca3af',
                              backgroundColor: '#ffffff',
                              marginRight: '14px',
                              flexShrink: 0,
                              transition: 'all 0.2s',
                            }}
                          />
                          <div>
                            <div className="d-flex align-items-center gap-2">
                              <span style={{ fontSize: '16px', fontWeight: 700, color: '#1f2937' }}>
                                Cash on Delivery (COD)
                              </span>
                              <span
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 700,
                                  color: '#4b5563',
                                  backgroundColor: '#f3f4f6',
                                  padding: '3px 8px',
                                  borderRadius: '20px',
                                }}
                              >
                                PAY AT DOORSTEP
                              </span>
                            </div>
                            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280', lineHeight: 1.4 }}>
                              Pay with cash or UPI directly to delivery agent upon receiving package
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Pay Button */}
                    <div>
                      <button
                        type="button"
                        className="tp-checkout-btn w-100"
                        onClick={handleSubmit}
                        disabled={isProcessingPayment}
                        style={{
                          backgroundColor: '#2874F0',
                          color: '#ffffff',
                          padding: '16px 24px',
                          fontSize: '16px',
                          fontWeight: 700,
                          borderRadius: '10px',
                          border: 'none',
                          cursor: isProcessingPayment ? 'not-allowed' : 'pointer',
                          boxShadow: '0 4px 14px rgba(40, 116, 240, 0.35)',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          letterSpacing: '0.3px',
                        }}
                        onMouseEnter={(e) => {
                          if (!isProcessingPayment) e.currentTarget.style.backgroundColor = '#1a5dc4';
                        }}
                        onMouseLeave={(e) => {
                          if (!isProcessingPayment) e.currentTarget.style.backgroundColor = '#2874F0';
                        }}
                      >
                        {isProcessingPayment ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Processing Secure Order...
                          </>
                        ) : selectedPaymentMethod === 'ONLINE' ? (
                          <>
                            <i className="las la-lock" style={{ fontSize: '18px' }}></i>
                            Proceed to Pay ₹{finalPayableAmount}
                          </>
                        ) : (
                          <>
                            <i className="las la-box" style={{ fontSize: '18px' }}></i>
                            Place Order via COD (₹{finalPayableAmount})
                          </>
                        )}
                      </button>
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
