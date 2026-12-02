import React, { useState, useEffect, useCallback } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import {
  Autoplay,
  Navigation,
  Pagination,
  Keyboard,
  Parallax,
  EffectFade,
} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import './HomeBanner.css';

const API_BASE = process.env.REACT_APP_API_BASE || 'https://cctvshoppee.onrender.com';

export default function HomeBanner({ storeId = 'default' }) {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return `${API_BASE}/${cleanPath}`;
  };

  const fetchSlides = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/api/slides/store/${storeId}`);
      const result = await response.json();

      if (result.success) {
        const processedSlides = (result.data || []).map((slide) => ({
          ...slide,
          imageUrl: getImageUrl(slide.image),
        }));
        setSlides(processedSlides);
      } else {
        setError(result.message || 'Failed to load slides');
      }
    } catch (err) {
      console.error('Error fetching slides:', err);
      setError('Network error: Unable to fetch slides');
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: '1380px' }}>
        <section className="hb-wrap" aria-label="Featured deals">
          <div
            style={{
              height: 'clamp(200px, 24vw, 350px)',
              borderRadius: '12px',
              backgroundColor: '#E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748B',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            Loading deals banner...
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ maxWidth: '1380px' }}>
        <section className="hb-wrap" aria-label="Featured deals">
          <div
            style={{
              padding: '44px 20px',
              borderRadius: '12px',
              textAlign: 'center',
              backgroundColor: '#FFFBEB',
              color: '#92400E',
              border: '1px solid #FDE68A',
            }}
          >
            <p style={{ marginBottom: '10px' }}>{error}</p>
            <button
              type="button"
              onClick={fetchSlides}
              style={{
                padding: '7px 16px',
                backgroundColor: '#2874F0',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Retry
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  return (
    <div className="container" style={{ maxWidth: '1380px' }}>
      <section className="hb-wrap" aria-label="Featured deals">
        <Swiper
          modules={[Autoplay, Navigation, Pagination, Keyboard, Parallax, EffectFade]}
          className="hb-swiper"
          slidesPerView={1}
          loop={slides.length > 1}
          speed={800}
          effect="fade"
          autoplay={{ delay: 3500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation={slides.length > 1}
          keyboard={{ enabled: true }}
          parallax
        >
          {slides.map((s) => (
            <SwiperSlide key={s._id}>
              <div className="hb-slide" style={{ backgroundColor: s.backgroundColor || 'transparent' }}>
                <img
                  src={s.imageUrl}
                  loading="lazy"
                  alt={s.title}
                  className="hb-bg"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://via.placeholder.com/1200x400/2874F0/ffffff?text=CCTV+Shoppee+Deals';
                  }}
                />
                <div className="hb-overlay" />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
    </div>
  );
}
