import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';

const API_URL = process.env.REACT_APP_API_URL || 'https://cctvshoppee.onrender.com';

function ShoppingCart() {
  const [cart, setCart] = useState([]);
  const [includeInstallation, setIncludeInstallation] = useState(false);
  const navigate = useNavigate();

  // Fetch cart from backend
  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      const response = await axios.get(`${API_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Add or subtract quantity
  const updateCartQuantity = async (productId, quantityChange) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/api/cart/add`,
        { productId, quantity: quantityChange },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCart();
    } catch (error) {
      console.error('Error updating cart quantity:', error);
    }
  };

  const handleIncrement = (index) => {
    const item = cart[index];
    updateCartQuantity(item.product._id, 1);
  };

  const handleDecrement = (index) => {
    const item = cart[index];
    if (item.quantity > 1) updateCartQuantity(item.product._id, -1);
  };

  const handleRemoveItem = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/cart/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCart(cart.filter(item => item.product._id !== productId));
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  // Price calculations
  const calculateTotal = () =>
    cart.reduce((total, item) => total + ((item.product.newPrice ?? 0) * item.quantity), 0);

  const calculateShippingCharges = () => (calculateTotal() >= 500 ? 0 : 100);
  const calculateDiscount = (total) => (total > 1000 ? total * 0.1 : 0);
  const calculateDeliveryCharges = () => (calculateTotal() >= 2000 ? 0 : 100);
  const calculatePackagingFee = () => 80;
  const calculateInstallationFee = () =>
    includeInstallation
      ? cart.filter(item => item.product.name.toLowerCase().includes('camera')).length * 700
      : 0;
  const calculateGST = (total) => Math.round(total * 0.18);

  const totalAmount = () => {
    const total = calculateTotal();
    return Math.round(
      total +
        calculateShippingCharges() +
        calculateDeliveryCharges() +
        calculatePackagingFee() +
        calculateInstallationFee() -
        calculateDiscount(total) +
        calculateGST(total)
    );
  };

  const handleProceedToCheckout = () => {
    if (!cart.length) return alert('Your cart is empty.');
    const total = calculateTotal();
    const cartDetails = {
      cart,
      shippingCharges: calculateShippingCharges(),
      deliveryCharges: calculateDeliveryCharges(),
      packagingFee: calculatePackagingFee(),
      installationFee: calculateInstallationFee(),
      discount: calculateDiscount(total),
      gst: calculateGST(total),
      totalAmount: totalAmount(),
    };
    navigate('/checkout', { state: { cartDetails } });
  };

  const validItems = cart.filter((item) => item && item.product);
  const totalQuantity = validItems.reduce((total, item) => total + (item.quantity || 1), 0);
  const subtotal = calculateTotal();
  const shippingAmt = calculateShippingCharges();
  const discountAmt = Math.round(calculateDiscount(subtotal) * 100) / 100;
  const deliveryAmt = calculateDeliveryCharges();
  const packagingAmt = calculatePackagingFee();
  const installationAmt = calculateInstallationFee();
  const gstAmt = calculateGST(subtotal);
  const finalTotal = totalAmount();

  return (
    <div style={{ backgroundColor: '#F5F7FA', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @media (min-width: 992px) {
          .cart-price-sticky {
            position: sticky;
            top: 90px;
          }
        }
      `}</style>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '56px' }}>
        {/* Breadcrumb */}
        <section
          className="breadcrumb__area include-bg"
          style={{ backgroundColor: '#F5F7FA', paddingTop: '34px', paddingBottom: '20px' }}
        >
          <div className="container">
            <div className="row">
              <div className="col-xxl-12">
                <div className="breadcrumb__content p-relative z-index-1">
                  <h3 className="breadcrumb__title" style={{ marginBottom: '4px' }}>Shopping Cart</h3>
                  <div className="breadcrumb__list">
                    <span><Link to="/">Home</Link></span>
                    <span>Shopping Cart</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cart Area */}
        <section style={{ paddingTop: '6px' }}>
          <div className="container">
            <div className="row g-4 align-items-start">
              {/* Left Side: Cart Items */}
              <div className="col-lg-8">
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '16px 22px',
                      borderBottom: '1px solid #E2E8F0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <h5 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                        Cart Items
                      </h5>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color: '#2874F0',
                          backgroundColor: '#EFF6FF',
                          borderRadius: '999px',
                          padding: '2px 10px',
                        }}
                      >
                        {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <Link
                      to="/product"
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#2874F0',
                        textDecoration: 'none',
                      }}
                    >
                      + Continue Shopping
                    </Link>
                  </div>

                  {validItems.length > 0 ? (
                    <div>
                      {cart.map((item, index) => {
                        if (!item || !item.product) return null;
                        const product = item.product;
                        const unitPrice = Number(product.newPrice ?? 0);
                        const mrpPrice = Number(product.price ?? 0);
                        const qty = item.quantity || 1;
                        const lineTotal = unitPrice * qty;
                        const discountPct =
                          mrpPrice > unitPrice
                            ? Math.round(((mrpPrice - unitPrice) / mrpPrice) * 100)
                            : 0;
                        const imageSrc = product.image?.startsWith('http')
                          ? product.image
                          : `${API_URL}/uploads/${product.image}`;

                        return (
                          <div
                            key={product._id || index}
                            style={{
                              padding: '20px 22px',
                              borderBottom: index < cart.length - 1 ? '1px solid #F1F5F9' : 'none',
                              display: 'flex',
                              gap: '18px',
                              alignItems: 'flex-start',
                              flexWrap: 'wrap',
                            }}
                          >
                            {/* Product Image */}
                            <Link
                              to={`/product/${product._id}`}
                              style={{
                                width: '104px',
                                height: '104px',
                                flexShrink: 0,
                                borderRadius: '12px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#FFFFFF',
                                padding: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <img
                                src={imageSrc}
                                alt={product.name}
                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                              />
                            </Link>

                            {/* Product Info & Controls */}
                            <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                              <Link
                                to={`/product/${product._id}`}
                                style={{
                                  display: 'block',
                                  fontSize: '15.5px',
                                  fontWeight: 600,
                                  color: '#0F172A',
                                  lineHeight: 1.4,
                                  textDecoration: 'none',
                                  marginBottom: '8px',
                                }}
                              >
                                {product.name}
                              </Link>

                              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                                <span style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                                  ₹{unitPrice.toLocaleString('en-IN')}
                                </span>
                                {mrpPrice > unitPrice && (
                                  <>
                                    <span style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'line-through' }}>
                                      ₹{mrpPrice.toLocaleString('en-IN')}
                                    </span>
                                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A' }}>
                                      {discountPct}% off
                                    </span>
                                  </>
                                )}
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                                {/* Quantity Stepper */}
                                <div
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '8px',
                                    backgroundColor: '#F8FAFC',
                                    overflow: 'hidden',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleDecrement(index)}
                                    disabled={qty <= 1}
                                    aria-label="Decrease quantity"
                                    style={{
                                      width: '32px',
                                      height: '32px',
                                      border: 'none',
                                      background: 'transparent',
                                      color: qty <= 1 ? '#CBD5E1' : '#334155',
                                      fontWeight: 700,
                                      fontSize: '16px',
                                      cursor: qty <= 1 ? 'not-allowed' : 'pointer',
                                      lineHeight: 1,
                                    }}
                                  >
                                    −
                                  </button>
                                  <span
                                    style={{
                                      minWidth: '34px',
                                      textAlign: 'center',
                                      fontSize: '13.5px',
                                      fontWeight: 700,
                                      color: '#0F172A',
                                      backgroundColor: '#FFFFFF',
                                      lineHeight: '32px',
                                      borderLeft: '1px solid #E2E8F0',
                                      borderRight: '1px solid #E2E8F0',
                                    }}
                                  >
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleIncrement(index)}
                                    aria-label="Increase quantity"
                                    style={{
                                      width: '32px',
                                      height: '32px',
                                      border: 'none',
                                      background: 'transparent',
                                      color: '#334155',
                                      fontWeight: 700,
                                      fontSize: '16px',
                                      cursor: 'pointer',
                                      lineHeight: 1,
                                    }}
                                  >
                                    +
                                  </button>
                                </div>

                                {/* Remove Button */}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(product._id)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    border: 'none',
                                    background: 'transparent',
                                    color: '#DC2626',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    padding: '4px 6px',
                                  }}
                                >
                                  <i className="las la-trash-alt" style={{ fontSize: '16px' }}></i>
                                  Remove
                                </button>
                              </div>
                            </div>

                            {/* Line Total */}
                            <div style={{ textAlign: 'right', minWidth: '100px', marginLeft: 'auto' }}>
                              <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '2px' }}>
                                Item Total
                              </div>
                              <div style={{ fontSize: '17px', fontWeight: 800, color: '#2874F0' }}>
                                ₹{lineTotal.toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '56px 24px' }}>
                      <i
                        className="las la-shopping-cart"
                        style={{ fontSize: '52px', color: '#94A3B8', display: 'block', marginBottom: '12px' }}
                      ></i>
                      <h5 style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                        Your Shopping Cart is empty
                      </h5>
                      <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '20px' }}>
                        Explore our CCTV cameras and security accessories to add items to your cart.
                      </p>
                      <Link
                        to="/product"
                        className="btn btn-primary px-4"
                        style={{
                          backgroundColor: '#2874F0',
                          borderColor: '#2874F0',
                          borderRadius: '8px',
                          fontWeight: 600,
                        }}
                      >
                        Browse Products
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Price Details Card */}
              <div className="col-lg-4">
                <div
                  className="cart-price-sticky"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                    padding: '22px',
                  }}
                >
                  <div
                    style={{
                      paddingBottom: '12px',
                      marginBottom: '16px',
                      borderBottom: '1px solid #E2E8F0',
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#475569',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                    }}
                  >
                    Price Details
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: '#334155' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Price ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Discount</span>
                      <span style={{ fontWeight: 600, color: '#16A34A' }}>
                        {discountAmt > 0 ? `-₹${discountAmt.toLocaleString('en-IN')}` : '₹0'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Shipping Charges</span>
                      <span style={{ fontWeight: 600, color: shippingAmt === 0 ? '#16A34A' : '#0F172A' }}>
                        {shippingAmt === 0 ? 'FREE' : `₹${shippingAmt.toLocaleString('en-IN')}`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Delivery Charges</span>
                      <span style={{ fontWeight: 600, color: deliveryAmt === 0 ? '#16A34A' : '#0F172A' }}>
                        {deliveryAmt === 0 ? 'FREE' : `₹${deliveryAmt.toLocaleString('en-IN')}`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Secured Packaging Fee</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>
                        ₹{packagingAmt.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '8px 10px',
                      }}
                    >
                      <label
                        htmlFor="cart-installation-toggle"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          margin: 0,
                          cursor: 'pointer',
                          fontWeight: 500,
                          color: '#334155',
                          fontSize: '13.5px',
                        }}
                      >
                        <input
                          id="cart-installation-toggle"
                          type="checkbox"
                          checked={includeInstallation}
                          onChange={() => setIncludeInstallation(!includeInstallation)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2874F0' }}
                        />
                        Installation Service
                      </label>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>
                        ₹{installationAmt.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>GST (18%)</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>
                        ₹{gstAmt.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div
                    style={{
                      marginTop: '16px',
                      paddingTop: '14px',
                      borderTop: '1px dashed #CBD5E1',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
                      Total Amount
                    </span>
                    <span style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{finalTotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {discountAmt > 0 && (
                    <div
                      style={{
                        marginTop: '12px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        backgroundColor: '#ECFDF5',
                        color: '#047857',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      You will save ₹{discountAmt.toLocaleString('en-IN')} on this order
                    </div>
                  )}

                  {/* Trust Note */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginTop: '16px',
                      padding: '10px 12px',
                      backgroundColor: '#F8FAFC',
                      borderRadius: '10px',
                      color: '#64748B',
                      fontSize: '12px',
                      lineHeight: 1.45,
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="22"
                      height="22"
                      fill="#16A34A"
                      viewBox="0 0 16 16"
                      style={{ flexShrink: 0 }}
                    >
                      <path
                        fillRule="evenodd"
                        d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.8 11.8 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7 7 0 0 0 1.048-.625 11.8 11.8 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.54 1.54 0 0 0-1.044-1.263 63 63 0 0 0-2.887-.87C9.843.266 8.69 0 8 0m2.146 5.146a.5.5 0 0 1 .708.708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793z"
                      />
                    </svg>
                    <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    disabled={validItems.length === 0}
                    style={{
                      marginTop: '16px',
                      width: '100%',
                      height: '46px',
                      border: 'none',
                      borderRadius: '10px',
                      backgroundColor: validItems.length === 0 ? '#94A3B8' : '#2874F0',
                      color: '#FFFFFF',
                      fontSize: '15px',
                      fontWeight: 700,
                      cursor: validItems.length === 0 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: validItems.length === 0 ? 'none' : '0 4px 12px rgba(40, 116, 240, 0.25)',
                    }}
                  >
                    Proceed to Checkout
                    <i className="las la-arrow-right" style={{ fontSize: '17px' }}></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ShoppingCart;
