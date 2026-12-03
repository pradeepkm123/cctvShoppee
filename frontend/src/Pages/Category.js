import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import banner1Img from '../Image/banner1.png';
import banner2Img from '../Image/banner2.png';

const FILE_HOST = 'https://cctvshoppee.onrender.com';

const toCategoryImageUrl = (img) => {
  if (!img) return '/no-image.png';
  const s = String(img).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;
  return `${FILE_HOST}${s.startsWith('/') ? '' : '/'}${s}`;
};

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const sliderRef = useRef(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${FILE_HOST}/api/categories`);
        setCategories(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to fetch categories. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const updateScrollState = () => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [categories]);

  const slideCategories = (direction) => {
    const el = sliderRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .cctv-category-slider::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <Navbar />

      <main style={{ flex: 1, paddingBottom: '56px' }}>
        <div className="container" style={{ maxWidth: '1320px', paddingTop: '20px' }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#64748B',
              marginBottom: '16px',
            }}
          >
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Categories</span>
          </nav>

          {/* CCTV Promo Banners */}
          <div className="row g-3 mb-4 align-items-stretch">
            <div className="col-lg-8">
              <div
                style={{
                  position: 'relative',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  backgroundImage: `linear-gradient(90deg, rgba(224, 240, 242, 0.96) 0%, rgba(224, 240, 242, 0.86) 52%, rgba(224, 240, 242, 0.15) 100%), url(${banner1Img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'right center',
                  border: '1px solid #CBD5E1',
                  padding: '30px 34px',
                  height: '235px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div style={{ maxWidth: '410px', zIndex: 1 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      borderRadius: '999px',
                      padding: '4px 12px',
                      marginBottom: '10px',
                    }}
                  >
                    Save up to 20%
                  </span>
                  <h2 style={{ fontSize: '25px', fontWeight: 800, color: '#0F172A', marginBottom: '8px', lineHeight: 1.22 }}>
                    Smart HD &amp; IP Surveillance Cameras
                  </h2>
                  <p style={{ fontSize: '13.5px', color: '#334155', marginBottom: '16px', lineHeight: 1.45 }}>
                    Full-color night vision, motion alerts, and weatherproof protection for homes &amp; offices.
                  </p>
                  <Link
                    to="/product"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      padding: '9px 18px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Shop Now <i className="las la-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div
                style={{
                  position: 'relative',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  backgroundImage: `linear-gradient(90deg, rgba(135, 212, 250, 0.96) 0%, rgba(135, 212, 250, 0.85) 55%, rgba(135, 212, 250, 0.15) 100%), url(${banner2Img})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'right center',
                  border: '1px solid #BAE6FD',
                  padding: '30px 26px',
                  height: '235px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div style={{ maxWidth: '220px', zIndex: 1 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      backgroundColor: '#0F172A',
                      color: '#FED200',
                      borderRadius: '999px',
                      padding: '4px 12px',
                      marginBottom: '10px',
                    }}
                  >
                    Up to 35% Off
                  </span>
                  <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#0F172A', marginBottom: '14px', lineHeight: 1.25 }}>
                    Wi-Fi PTZ &amp; 360° Cameras
                  </h3>
                  <Link
                    to="/product"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '9px 16px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Explore <i className="las la-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Row Horizontal Sliding Categories Container */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '22px 24px 26px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
          >
            {/* Header + Slide Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                paddingBottom: '16px',
                marginBottom: '18px',
                borderBottom: '1px solid #F1F5F9',
              }}
            >
              <div>
                <h1 style={{ margin: 0, fontSize: '21px', fontWeight: 800, color: '#0F172A' }}>
                  Browse All Categories
                </h1>
                <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#64748B' }}>
                  Showing {categories.length} {categories.length === 1 ? 'category' : 'categories'} · Slide left or right to view more
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => slideCategories('left')}
                  disabled={!canScrollLeft}
                  aria-label="Slide categories left"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: canScrollLeft ? '#0F172A' : '#CBD5E1',
                    cursor: canScrollLeft ? 'pointer' : 'not-allowed',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                  }}
                >
                  <i className="las la-angle-left"></i>
                </button>
                <button
                  type="button"
                  onClick={() => slideCategories('right')}
                  disabled={!canScrollRight}
                  aria-label="Slide categories right"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: canScrollRight ? '#0F172A' : '#CBD5E1',
                    cursor: canScrollRight ? 'pointer' : 'not-allowed',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                  }}
                >
                  <i className="las la-angle-right"></i>
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748B' }}>
                Loading categories...
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: '#DC2626' }}>
                {error}
              </div>
            ) : categories.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748B' }}>
                No categories available yet.
              </div>
            ) : (
              <div
                ref={sliderRef}
                className="cctv-category-slider"
                onScroll={updateScrollState}
                style={{
                  display: 'grid',
                  gridTemplateRows: 'repeat(2, 1fr)',
                  gridAutoFlow: 'column',
                  gridAutoColumns: 'minmax(260px, calc((100% - 32px) / 3))',
                  gap: '16px',
                  overflowX: 'auto',
                  scrollBehavior: 'smooth',
                  paddingBottom: '4px',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                }}
              >
                {categories.map((category, index) => (
                  <Link
                    key={category._id || index}
                    to={`/product?category=${encodeURIComponent(category.name)}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '16px',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.boxShadow = '0 10px 22px rgba(15, 23, 42, 0.08)';
                      e.currentTarget.style.borderColor = '#BFDBFE';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = '#E2E8F0';
                    }}
                  >
                    <div
                      style={{
                        height: '165px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '10px',
                        padding: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '14px',
                      }}
                    >
                      <img
                        src={toCategoryImageUrl(category.image)}
                        alt={category.name}
                        loading="lazy"
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        onError={(e) => {
                          e.currentTarget.src = '/no-image.png';
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                          {category.name}
                        </h3>
                        <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>
                          {category.productCount || 0} {category.productCount === 1 ? 'Product' : 'Products'}
                        </span>
                      </div>
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: '#EFF6FF',
                          color: '#2874F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px',
                          flexShrink: 0,
                        }}
                      >
                        <i className="las la-arrow-right"></i>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Category;
