import React from 'react';
import { Link } from 'react-router-dom';
import myWishlist from '../Image/mywishlist.png';

const CartDialog = ({
  cart = [],
  isCartOpen,
  toggleCart,
  handleRemoveItem,
  handleIncrement,
  handleDecrement,
  calculateTotal,
}) => {
  if (!isCartOpen) return null;

  const validItems = cart.filter((item) => item && item.product);
  const totalQuantity = validItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = Number(calculateTotal ? calculateTotal() : 0) || 0;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={toggleCart}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(2px)',
          zIndex: 9998,
        }}
      />

      {/* Slide-over Cart Drawer */}
      <aside
        role="dialog"
        aria-label="Shopping Cart"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: 'min(410px, 94vw)',
          height: '100vh',
          backgroundColor: '#FFFFFF',
          boxShadow: '-10px 0 32px rgba(15, 23, 42, 0.16)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: '#EFF6FF',
                color: '#2874F0',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
              }}
            >
              <i className="las la-shopping-bag"></i>
            </span>
            <div>
              <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                Shopping Cart
              </h4>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleCart}
            aria-label="Close cart"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#334155',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '18px',
            }}
          >
            <i className="las la-times"></i>
          </button>
        </div>

        {/* Scrollable Cart Items */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 20px',
            backgroundColor: '#F8FAFC',
          }}
        >
          {validItems.length > 0 ? (
            cart.map((item, index) => {
              if (!item || !item.product) return null;
              const product = item.product;
              const imageSrc = product.image?.startsWith('http')
                ? product.image
                : `https://cctvshoppee.onrender.com/uploads/${product.image}`;
              const unitPrice = Number(product.newPrice || 0);
              const originalPrice = Number(product.price || 0);
              const lineTotal = unitPrice * (item.quantity || 1);

              return (
                <div
                  key={product._id || index}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    padding: '12px',
                    marginBottom: '12px',
                    borderRadius: '12px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  <Link
                    to={`/product/${product._id}`}
                    onClick={toggleCart}
                    style={{
                      width: '78px',
                      height: '78px',
                      flexShrink: 0,
                      borderRadius: '10px',
                      border: '1px solid #F1F5F9',
                      backgroundColor: '#FFFFFF',
                      padding: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={imageSrc}
                      alt={product.name}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </Link>

                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <Link
                        to={`/product/${product._id}`}
                        onClick={toggleCart}
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 600,
                          color: '#0F172A',
                          lineHeight: 1.35,
                          textDecoration: 'none',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {product.name}
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(product._id)}
                        title="Remove item"
                        aria-label="Remove item"
                        style={{
                          border: 'none',
                          background: '#FEF2F2',
                          color: '#EF4444',
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          flexShrink: 0,
                          fontSize: '15px',
                        }}
                      >
                        <i className="las la-trash-alt"></i>
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '10px',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#2874F0' }}>
                          ₹{lineTotal.toLocaleString('en-IN')}
                        </span>
                        {originalPrice > unitPrice && (
                          <span
                            style={{
                              fontSize: '12px',
                              color: '#94A3B8',
                              textDecoration: 'line-through',
                              marginLeft: '6px',
                            }}
                          >
                            ₹{(originalPrice * (item.quantity || 1)).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      {/* Quantity Stepper Pill */}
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
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          style={{
                            width: '28px',
                            height: '28px',
                            border: 'none',
                            background: 'transparent',
                            color: item.quantity <= 1 ? '#CBD5E1' : '#334155',
                            fontWeight: 700,
                            fontSize: '15px',
                            cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                            lineHeight: 1,
                          }}
                        >
                          −
                        </button>
                        <span
                          style={{
                            minWidth: '28px',
                            textAlign: 'center',
                            fontSize: '13px',
                            fontWeight: 700,
                            color: '#0F172A',
                            backgroundColor: '#FFFFFF',
                            lineHeight: '28px',
                            borderLeft: '1px solid #E2E8F0',
                            borderRight: '1px solid #E2E8F0',
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleIncrement(index)}
                          aria-label="Increase quantity"
                          style={{
                            width: '28px',
                            height: '28px',
                            border: 'none',
                            background: 'transparent',
                            color: '#334155',
                            fontWeight: 700,
                            fontSize: '15px',
                            cursor: 'pointer',
                            lineHeight: 1,
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                padding: '44px 20px',
                textAlign: 'center',
                marginTop: '20px',
              }}
            >
              <img
                src={myWishlist}
                alt="Empty Cart"
                style={{ width: '110px', height: 'auto', marginBottom: '14px', opacity: 0.9 }}
              />
              <h5 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                Your Cart is empty
              </h5>
              <p style={{ margin: '0 0 18px', fontSize: '13px', color: '#64748B' }}>
                Add security cameras or accessories to see them here.
              </p>
              <Link
                to="/product"
                onClick={toggleCart}
                className="btn btn-primary btn-sm px-4"
                style={{
                  backgroundColor: '#2874F0',
                  borderColor: '#2874F0',
                  borderRadius: '8px',
                  fontWeight: 600,
                  padding: '8px 18px',
                }}
              >
                Browse Products
              </Link>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '6px',
            }}
          >
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#475569' }}>
              Subtotal ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})
            </span>
            <span style={{ fontSize: '19px', fontWeight: 800, color: '#0F172A' }}>
              ₹{subtotal.toLocaleString('en-IN')}
            </span>
          </div>

          <p style={{ margin: '0 0 14px', fontSize: '12px', color: '#16A34A', fontWeight: 500 }}>
            Coupons &amp; SuperCoins can be applied at Checkout
          </p>

          <Link
            to="/cart"
            onClick={toggleCart}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              height: '44px',
              borderRadius: '10px',
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <i className="las la-shopping-cart" style={{ fontSize: '19px' }}></i>
            View Cart
          </Link>
        </div>
      </aside>
    </>
  );
};

export default CartDialog;
