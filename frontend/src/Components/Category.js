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
      [direction === 'prev' ? 'left' : 'right']: direction === 'prev' ? '-20px' : '-16px',
      transform: 'translateY(-50%)',
      zIndex: 6,
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      border: '1px solid #E2E8F0',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      boxShadow: '0 6px 16px rgba(15, 23, 42, 0.14)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
    }}
  >
    <i
      className={`las la-angle-${direction === 'prev' ? 'left' : 'right'}`}
      style={{ fontSize: '16px', fontWeight: 700 }}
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
    autoplaySpeed: 2600,
    pauseOnHover: true,
    swipeToSlide: true,
    arrows: categories.length > 1,
    prevArrow: <CarouselArrow direction="prev" />,
    nextArrow: <CarouselArrow direction="next" />,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: Math.min(4, categories.length) } },
      { breakpoint: 992, settings: { slidesToShow: Math.min(3, categories.length) } },
      { breakpoint: 700, settings: { slidesToShow: Math.min(2, categories.length) } },
      { breakpoint: 480, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section style={{ marginTop: '14px' }}>
      <style>{`
        .cctv-cat-scroll-area .slick-prev:before,
        .cctv-cat-scroll-area .slick-next:before {
          display: none;
        }
        .cctv-cat-scroll-area .slick-list {
          margin: -8px -9px;
          padding: 8px 0;
        }
        .cctv-cat-scroll-area .slick-slide > div {
          padding: 0 9px;
          box-sizing: border-box;
        }
        .cctv-cat-item-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-decoration: none;
          height: 222px;
          background-color: #FFFFFF;
          border: 1px solid #E5EEFF;
          border-radius: 16px;
          padding: 16px 12px 16px;
          box-shadow: 0 6px 18px rgba(37, 99, 235, 0.08), inset 0 -3px 0 #3B82F6;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .cctv-cat-item-card:hover {
          transform: translateY(-4px);
          border-color: #93C5FD;
          box-shadow: 0 12px 24px rgba(37, 99, 235, 0.14), inset 0 -3px 0 #1D4ED8;
        }
        .cctv-all-products-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-decoration: none;
          width: 178px;
          height: 222px;
          border-radius: 16px;
          background: linear-gradient(165deg, #2B82FF 0%, #0047AB 100%);
          color: #FFFFFF;
          padding: 16px 14px;
          box-shadow: 0 10px 24px rgba(0, 71, 171, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .cctv-all-products-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 28px rgba(0, 71, 171, 0.34);
        }
        @media (max-width: 575px) {
          .cctv-all-products-card {
            width: 146px;
            padding: 14px 10px;
          }
        }
      `}</style>

      <div className="container" style={{ maxWidth: '1380px' }}>
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #F8FBFF 0%, #ECF3FF 100%)',
            borderRadius: '18px',
            border: '1px solid #E2ECFF',
            boxShadow: '0 4px 18px rgba(15, 23, 42, 0.05)',
            padding: '22px 24px 26px',
          }}
        >
          {/* Decorative Soft Blue Circle Glow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-60px',
              right: '-40px',
              width: '280px',
              height: '280px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(59, 130, 246, 0.14) 0%, rgba(59, 130, 246, 0) 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Section Header Row */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '4px',
                  height: '26px',
                  backgroundColor: '#1D4ED8',
                  borderRadius: '999px',
                  transform: 'skewX(-14deg)',
                  marginTop: '3px',
                  flexShrink: 0,
                }}
              />
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '23px',
                    fontWeight: 800,
                    color: '#0F172A',
                    lineHeight: 1.2,
                  }}
                >
                  Shop by <span style={{ color: '#1D4ED8' }}>Category</span>
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '13px', color: '#475569' }}>
                  Explore our wide range of CCTV &amp; Security Products
                </p>
              </div>
            </div>

            <Link
              to="/category"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'linear-gradient(90deg, #1D4ED8 0%, #0052CC 100%)',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 700,
                padding: '9px 18px',
                borderRadius: '999px',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)',
              }}
            >
              <span>View All Categories</span>
              <i className="las la-arrow-right" style={{ fontSize: '14px' }}></i>
            </Link>
          </div>

          {/* Cards Layout: Fixed Left All Products + Scrollable Right Categories */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              alignItems: 'stretch',
              gap: '20px',
            }}
          >
            {/* Fixed Left Card */}
            <div style={{ flexShrink: 0 }}>
              <Link to="/product" className="cctv-all-products-card">
                <div
                  style={{
                    width: '76px',
                    height: '76px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <svg width="72" height="72" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path
                      d="M32 4L10 13V29C10 43.2 19.4 55.9 32 60C44.6 55.9 54 43.2 54 29V13L32 4Z"
                      fill="rgba(255,255,255,0.16)"
                    />
                    <rect x="17" y="21" width="30" height="7" rx="3.5" fill="#FFFFFF" />
                    <path d="M20 28C20 35.732 25.3726 42 32 42C38.6274 42 44 35.732 44 28H20Z" fill="#E2E8F0" />
                    <circle cx="32" cy="34" r="6" fill="#0F172A" />
                    <circle cx="32" cy="34" r="2.6" fill="#38BDF8" />
                  </svg>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2 }}>
                    All Products
                  </div>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.85)', marginTop: '3px', lineHeight: 1.3 }}>
                    Discover Complete Security Solutions
                  </div>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: '#FED200',
                    color: '#0F172A',
                    fontSize: '12px',
                    fontWeight: 800,
                    padding: '6px 14px',
                    borderRadius: '999px',
                    boxShadow: '0 3px 8px rgba(0, 0, 0, 0.15)',
                  }}
                >
                  Shop Grid <i className="las la-arrow-right" style={{ fontSize: '12px' }}></i>
                </span>
              </Link>
            </div>

            {/* Horizontally Scrolling Right Categories */}
            <div
              className="cctv-cat-scroll-area"
              style={{
                flex: 1,
                minWidth: 0,
                position: 'relative',
              }}
            >
              <Slider {...sliderSettings}>
                {categories.map((cat, idx) => {
                  const count = cat.productCount || 0;
                  return (
                    <div key={cat._id || idx}>
                      <Link to={toCategoryUrl(cat)} className="cctv-cat-item-card">
                        <div
                          style={{
                            width: '100%',
                            height: '116px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '6px',
                            background: 'radial-gradient(circle, #F1F6FF 0%, rgba(255,255,255,0) 72%)',
                            borderRadius: '12px',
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

                        <div style={{ textAlign: 'center', width: '100%' }}>
                          <div
                            style={{
                              fontSize: '14.5px',
                              fontWeight: 700,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              marginBottom: '6px',
                            }}
                          >
                            {cat.name}
                          </div>

                          <span
                            style={{
                              display: 'inline-block',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#1D4ED8',
                              backgroundColor: '#EBF3FE',
                              borderRadius: '999px',
                              padding: '3px 12px',
                            }}
                          >
                            {count} {count === 1 ? 'Item' : 'Items'}
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </Slider>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Category;
