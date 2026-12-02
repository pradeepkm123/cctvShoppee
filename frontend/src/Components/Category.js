// src/Components/Category.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const FILE_HOST = 'https://cctvshoppee.onrender.com';

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${FILE_HOST}/api/categories`);
        setCategories(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Unable to load categories');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const toCategoryUrl = (cat) => `/product?category=${encodeURIComponent(cat.name || cat.slug)}`;

  const toImageSrc = (img) => {
    if (!img) return '/no-image.png';
    if (/^https?:\/\//i.test(img)) return img;
    return `${FILE_HOST}${img.startsWith('/') ? '' : '/'}${img}`;
  };

  if (loading || error || categories.length === 0) {
    return null;
  }

  return (
    <section style={{ paddingTop: '12px' }}>
      <div className="container" style={{ maxWidth: '1380px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: categories.length <= 7 ? 'space-around' : 'flex-start',
            gap: '20px',
            overflowX: 'auto',
            scrollbarWidth: 'thin',
          }}
        >
          {/* Quick All Products Chip */}
          <Link
            to="/product"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textDecoration: 'none',
              minWidth: '88px',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: '66px',
                height: '66px',
                borderRadius: '14px',
                backgroundColor: '#EFF6FF',
                border: '1px solid #DBEAFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2874F0',
                fontSize: '26px',
                marginBottom: '6px',
              }}
            >
              <i className="las la-th-large"></i>
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', textAlign: 'center' }}>
              All Products
            </span>
            <span style={{ fontSize: '11px', color: '#64748B' }}>Shop Grid</span>
          </Link>

          {categories.map((cat, idx) => (
            <Link
              key={cat._id || idx}
              to={toCategoryUrl(cat)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textDecoration: 'none',
                minWidth: '94px',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: '66px',
                  height: '66px',
                  borderRadius: '14px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '6px',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={toImageSrc(cat.image)}
                  alt={cat.name}
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    e.currentTarget.src = '/no-image.png';
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#0F172A',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.name}
              </span>
              {typeof cat.productCount === 'number' && (
                <span style={{ fontSize: '11px', color: '#64748B' }}>
                  {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Category;
