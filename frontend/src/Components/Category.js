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
      [direction === 'prev' ? 'left' : 'right']: '-6px',
      transform: 'translateY(-50%)',
      zIndex: 5,
      width: '34px',
      height: '34px',
      borderRadius: '50%',
      border: '1px solid #E2E8F0',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      boxShadow: '0 4px 10px rgba(15, 23, 42, 0.12)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
    }}
  >
    <i className={`las la-angle-${direction === 'prev' ? 'left' : 'right'}`} style={{ fontSize: '16px', fontWeight: 700 }}></i>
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

  const allItems = [
    {
      _id: 'all-products',
      name: 'All Products',
      subtitle: 'Shop Grid',
      isAll: true,
      url: '/product',
    },
    ...categories.map((cat) => ({
      ...cat,
      subtitle:
        typeof cat.productCount === 'number'
          ? `${cat.productCount} ${cat.productCount === 1 ? 'item' : 'items'}`
          : '',
      url: toCategoryUrl(cat),
    })),
  ];

  const desktopSlides = Math.min(6, Math.max(1, allItems.length - 1)) || 1;

  const sliderSettings = {
    dots: false,
    infinite: allItems.length > desktopSlides,
    speed: 650,
    slidesToShow: desktopSlides,
    slidesToScroll: 1,
    autoplay: allItems.length > 1,
    autoplaySpeed: 2400,
    pauseOnHover: true,
    swipeToSlide: true,
    arrows: allItems.length > 1,
    prevArrow: <CarouselArrow direction="prev" />,
    nextArrow: <CarouselArrow direction="next" />,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: Math.min(5, allItems.length) } },
      { breakpoint: 992, settings: { slidesToShow: Math.min(4, allItems.length) } },
      { breakpoint: 768, settings: { slidesToShow: Math.min(3, allItems.length) } },
      { breakpoint: 480, settings: { slidesToShow: Math.min(2, allItems.length) } },
    ],
  };

  return (
    <section style={{ paddingTop: '12px' }}>
      <style>{`
        .cctv-cat-strip .slick-prev:before,
        .cctv-cat-strip .slick-next:before {
          display: none;
        }
      `}</style>
      <div className="container-fluid px-3 px-lg-4">
        <div
          className="cctv-cat-strip"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
            padding: '14px 28px',
            position: 'relative',
          }}
        >
          <Slider {...sliderSettings}>
            {allItems.map((item, idx) => (
              <div key={item._id || idx}>
                <Link
                  to={item.url}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textDecoration: 'none',
                    padding: '4px 8px',
                  }}
                >
                  {item.isAll ? (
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
                  ) : (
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
                        src={toImageSrc(item.image)}
                        alt={item.name}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        onError={(e) => {
                          e.currentTarget.src = '/no-image.png';
                        }}
                      />
                    </div>
                  )}

                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: item.isAll ? 700 : 600,
                      color: '#0F172A',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '130px',
                    }}
                  >
                    {item.name}
                  </span>
                  {item.subtitle && (
                    <span style={{ fontSize: '11px', color: '#64748B' }}>
                      {item.subtitle}
                    </span>
                  )}
                </Link>
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}

export default Category;
