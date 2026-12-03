import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { WishlistContext } from './WishlistContext';

const FILE_HOST = 'https://cctvshoppee.onrender.com';

export const toProductImageUrl = (u) => {
  if (!u) return '/no-image.png';
  let s = String(u).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.toLowerCase().startsWith('uploads/')) {
    s = 'uploads/' + s.replace(/^\/+/, '');
  }
  return `${FILE_HOST}/${s}`;
};

/**
 * Flipkart-style uniform product card with fixed-height image showcase,
 * rating pill, discount percentage, and Free delivery tag.
 */
const FlipkartProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { wishlistIds = [], addingWishlistId = null, toggleWishlist } =
    useContext(WishlistContext) || {};

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(String(product._id));
  const newPrice = Number(product.newPrice ?? 0);
  const oldPrice = Number(product.oldPrice ?? 0);
  const discountPct =
    oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;

  return (
    <Link
      to={`/product/${product._id}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '12px',
        textDecoration: 'none',
        color: 'inherit',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 8px 20px rgba(15, 23, 42, 0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Image Box */}
      <div
        style={{
          position: 'relative',
          height: '175px',
          backgroundColor: '#F8FAFC',
          borderRadius: '8px',
          padding: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '10px',
          overflow: 'hidden',
        }}
      >
        {(discountPct > 0 || product.productBadge) && (
          <span
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              backgroundColor: discountPct > 0 ? '#16A34A' : '#2874F0',
              color: '#FFFFFF',
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '4px',
              letterSpacing: '0.2px',
            }}
          >
            {discountPct > 0 ? `${discountPct}% OFF` : product.productBadge}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (toggleWishlist) {
              toggleWishlist(product._id, () => navigate('/login'));
            }
          }}
          disabled={addingWishlistId === product._id}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: isWishlisted ? '1px solid #FECACA' : '1px solid #E2E8F0',
            backgroundColor: isWishlisted ? '#FEF2F2' : '#FFFFFF',
            color: isWishlisted ? '#EF4444' : '#94A3B8',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: '16px',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
            zIndex: 2,
          }}
        >
          <i className={isWishlisted ? 'las la-heart' : 'lar la-heart'}></i>
        </button>

        <img
          src={toProductImageUrl(product.image)}
          alt={product.name}
          loading="lazy"
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
          }}
          onError={(e) => {
            e.currentTarget.src = '/no-image.png';
          }}
        />
      </div>

      {/* Category / Brand Label */}
      <div
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#64748B',
          textTransform: 'uppercase',
          letterSpacing: '0.3px',
          marginBottom: '3px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {typeof product.category === 'string' && product.category
          ? product.category
          : product.brand || 'CCTV Camera'}
      </div>

      {/* Clamped Title */}
      <div
        style={{
          fontSize: '13.5px',
          fontWeight: 600,
          color: '#0F172A',
          lineHeight: 1.38,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          minHeight: '37px',
          marginBottom: '6px',
        }}
      >
        {product.name}
      </div>

      {/* Flipkart Green Rating Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            backgroundColor: '#16A34A',
            color: '#FFFFFF',
            fontSize: '11px',
            fontWeight: 700,
            padding: '1px 6px',
            borderRadius: '4px',
          }}
        >
          4.6 <i className="fa-solid fa-star" style={{ fontSize: '9px' }}></i>
        </span>
        <span style={{ fontSize: '11.5px', color: '#64748B' }}>Verified</span>
      </div>

      {/* Pricing */}
      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
            ₹{newPrice.toLocaleString('en-IN')}
          </span>
          {oldPrice > newPrice && (
            <span style={{ fontSize: '12px', color: '#94A3B8', textDecoration: 'line-through' }}>
              ₹{oldPrice.toLocaleString('en-IN')}
            </span>
          )}
          {discountPct > 0 && (
            <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#16A34A' }}>
              {discountPct}% off
            </span>
          )}
        </div>

        <div style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600, marginTop: '3px' }}>
          {newPrice >= 500 ? 'Free delivery' : 'Standard delivery'}
        </div>
      </div>
    </Link>
  );
};

export default FlipkartProductCard;
