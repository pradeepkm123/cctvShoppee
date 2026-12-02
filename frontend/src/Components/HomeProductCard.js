import React from 'react';
import { Link } from 'react-router-dom';
import { toAbsUrl } from '../utils/mediaUrl';

const BADGE_COLORS = {
  hot: { bg: '#EF4444', color: '#FFFFFF' },
  sale: { bg: '#2563EB', color: '#FFFFFF' },
  trending: { bg: '#16A34A', color: '#FFFFFF' },
  new: { bg: '#7C3AED', color: '#FFFFFF' },
};

const HomeProductCard = ({ product }) => {
  if (!product) return null;

  const newPrice = Number(product.newPrice || 0);
  const oldPrice = Number(product.oldPrice || 0);
  const discountPct =
    oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;

  const badgeKey = String(product.productBadge || '').toLowerCase();
  const badgeStyle = BADGE_COLORS[badgeKey] || { bg: '#0F172A', color: '#FFFFFF' };

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '14px',
        border: '1px solid #E2E8F0',
        backgroundColor: '#FFFFFF',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      {/* Image Container */}
      <div
        style={{
          position: 'relative',
          height: '195px',
          backgroundColor: '#F8FAFC',
          padding: '14px',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {discountPct > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#16A34A',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
            }}
          >
            {discountPct}% OFF
          </span>
        )}

        {product.productBadge && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.color,
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              textTransform: 'uppercase',
              letterSpacing: '0.3px',
            }}
          >
            {product.productBadge}
          </span>
        )}

        <Link
          to={`/product/${product._id}`}
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={toAbsUrl(product.image)}
            alt={product.name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
            }}
            onError={(e) => {
              e.currentTarget.src = '/no-image.png';
            }}
          />
        </Link>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <Link
            to={
              product.category
                ? `/product?category=${encodeURIComponent(product.category)}`
                : '/product'
            }
            style={{
              display: 'inline-block',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#64748B',
              textDecoration: 'none',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              marginBottom: '4px',
            }}
          >
            {product.category || product.brand || 'CCTV Camera'}
          </Link>

          <Link
            to={`/product/${product._id}`}
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#0F172A',
              lineHeight: 1.4,
              textDecoration: 'none',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '39px',
            }}
          >
            {product.name}
          </Link>

          <div style={{ color: '#F59E0B', fontSize: '12px', marginTop: '6px' }}>
            <i className="fa-solid fa-star me-1"></i>
            <i className="fa-solid fa-star me-1"></i>
            <i className="fa-solid fa-star me-1"></i>
            <i className="fa-solid fa-star me-1"></i>
            <i className="fa-solid fa-star-half-stroke"></i>
          </div>
        </div>

        <div
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid #F1F5F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '17px', fontWeight: 800, color: '#2874F0' }}>
              ₹{newPrice.toLocaleString('en-IN')}
            </span>
            {oldPrice > newPrice && (
              <span
                style={{
                  fontSize: '12px',
                  color: '#94A3B8',
                  textDecoration: 'line-through',
                }}
              >
                ₹{oldPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <Link
            to={`/product/${product._id}`}
            style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#2874F0',
              backgroundColor: '#EFF6FF',
              borderRadius: '8px',
              padding: '5px 10px',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            View →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomeProductCard;
