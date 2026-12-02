import React, { useState, useEffect, useCallback } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination, Keyboard, EffectFade } from 'swiper/modules';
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

      if (result.success && Array.isArray(result.data)) {
        const processedSlides = result.data.map((slide) => ({
          ...slide,
          imageUrl: getImageUrl(slide.image),
        }));
        setSlides(processedSlides);
      } else {
        setError(result.message || 'Failed to load slides');
      }
    } catch (err) {
      console.error('Error fetching slides:', err);
      setError('Unable to load promotional slides');
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  if (loading) {
    return (
      <section style={{ paddingTop: '18px', paddingBottom: '8px' }} aria-label="Featured deals">
        <div className="container">
          <div
            style={{
              height: 'clamp(220px, 28vw, 390px)',
              borderRadius: '18px',
              backgroundColor: '#E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748B',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            Loading featured banners...
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ paddingTop: '18px', paddingBottom: '8px' }} aria-label="Featured deals">
        <div className="container">
          <div
            style={{
              padding: '40px 20px',
              borderRadius: '18px',
              textAlign: 'center',
              backgroundColor: '#FEF3C7',
              color: '#92400E',
              border: '1px solid #FDE68A',
            }}
          >
            <p style={{ marginBottom: '10px', fontWeight: 600 }}>{error}</p>
            <button
              type="button"
              onClick={fetchSlides}
              className="btn btn-sm btn-primary"
              style={{ borderRadius: '8px', fontWeight: 600 }}
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) return null;

  return (
    <section style={{ paddingTop: '18px', paddingBottom: '8px' }} aria-label="Featured deals">
      <div className="container">
        <div
          style={{
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: '0 8px 26px rgba(15, 23, 42, 0.12)',
            border: '1px solid #E2E8F0',
          }}
        >
          <Swiper
            modules={[Autoplay, Navigation, Pagination, Keyboard, EffectFade]}
            className="hb-swiper"
            style={{ height: 'clamp(220px, 28vw, 390px)' }}
            slidesPerView={1}
            loop={slides.length > 1}
            speed={700}
            effect="fade"
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={slides.length > 1}
            keyboard={{ enabled: true }}
          >
            {slides.map((s) => (
              <SwiperSlide key={s._id}>
                <div
                  className="hb-slide"
                  style={{
                    backgroundColor: s.backgroundColor || '#1E293B',
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <img
                    src={s.imageUrl}
                    loading="lazy"
                    alt={s.title || 'Featured Offer'}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      display: 'block',
                    }}
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://via.placeholder.com/1200x400/484848/FED200?text=CCTV+Shoppee';
                    }}
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
