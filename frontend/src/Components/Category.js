// src/Components/Category.js
import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import axios from 'axios';
import { Link } from 'react-router-dom';

const FILE_HOST = 'https://cctvshoppee.onrender.com';

const CarouselArrow = ({ className, onClick, direction }) => (
  <button
    type="button"
    className={className}
    onClick={onClick}
    aria-label={direction === 'prev' ? 'Previous categories' : 'Next categories'}
    style={{
      position: 'absolute',
      top: '50%',
      [direction === 'prev' ? 'left' : 'right']: '4px',
      transform: 'translateY(-50%)',
      zIndex: 5,
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      border: '1px solid #CBD5E1',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
    }}
  >
    <i
      className={`las la-angle-${direction === 'prev' ? 'left' : 'right'}`}
      style={{ fontSize: '15px', fontWeight: 700 }}
    ></i>
  </button>
);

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

  const desktopSlides = Math.min(5, Math.max(1, categories.length - 1)) || 1;

  const sliderSettings = {
    dots: false,
    infinite: categories.length > desktopSlides,
    speed: 600,
    slidesToShow: desktopSlides,
    slidesToScroll: 1,
    autoplay: categories.length > 1,
    autoplaySpeed: 2400,
    pauseOnHover: true,
    swipeToSlide: true,
    arrows: categories.length > 1,
    prevArrow: <CarouselArrow direction="prev" />,
    nextArrow: <CarouselArrow direction="next" />,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: Math.min(4, categories.length) } },
      { breakpoint: 992, settings: { slidesToShow: Math.min(3, categories.length) } },
      { breakpoint: 640, settings: { slidesToShow: Math.min(2, categories.length) } },
      { breakpoint: 420, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section style={{ marginTop: '14px' }}>
      <style>{`
        .cctv-cat-scroll-area .slick-prev:before,
        .cctv-cat-scroll-area .slick-next:before {
          display: none;
        }
        .cctv-cat-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-decoration: none;
          background-color: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 12px 10px;
          transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }
        .cctv-cat-card:hover {
          transform: translateY(-2px);
          background-color: #FFFFFF;
          border-color: #2874F0;
          box-shadow: 0 6px 14px rgba(40, 116, 240, 0.12);
        }
      `}</style>

      <div className="container" style={{ maxWidth: '1380px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          {/* Fixed Left Side: All Products Card */}
          <div
            style={{
              flexShrink: 0,
              paddingRight: '14px',
              borderRight: '1px solid #E2E8F0',
            }}
          >
            <Link
              to="/product"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                width: '126px',
                minHeight: '122px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #2874F0 0%, #1D4ED8 100%)',
                color: '#FFFFFF',
                padding: '12px 10px',
                boxShadow: '0 6px 16px rgba(40, 116, 240, 0.25)',
                transition: 'transform 0.18s ease',
              }}
            >
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  marginBottom: '8px',
                }}
              >
                <i className="las la-th-large"></i>
              </div>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#FFFFFF', textAlign: 'center' }}>
                All Products
              </span>
              <span
                style={{
                  marginTop: '3px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#FED200',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
              >
                Shop Grid <i className="las la-arrow-right" style={{ fontSize: '11px' }}></i>
              </span>
            </Link>
          </div>

          {/* Right Side: Horizontally Scrolling Categories */}
          <div
            className="cctv-cat-scroll-area"
            style={{
              flex: 1,
              minWidth: 0,
              position: 'relative',
              padding: '0 22px',
            }}
          >
            <Slider {...sliderSettings}>
              {categories.map((cat, idx) => (
                <div key={cat._id || idx} style={{ padding: '4px 7px' }}>
                  <Link to={toCategoryUrl(cat)} className="cctv-cat-card">
                    <div
                      style={{
                        width: '62px',
                        height: '62px',
                        borderRadius: '12px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        padding: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '8px',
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
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: '100%',
                      }}
                    >
                      {cat.name}
                    </span>

                    <span
                      style={{
                        marginTop: '3px',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#2874F0',
                        backgroundColor: '#EFF6FF',
                        borderRadius: '999px',
                        padding: '1px 8px',
                      }}
                    >
                      {typeof cat.productCount === 'number'
                        ? `${cat.productCount} ${cat.productCount === 1 ? 'item' : 'items'}`
                        : 'Explore'}
                    </span>
                  </Link>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Category;
