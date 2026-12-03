import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const API_BASE = process.env.REACT_APP_API_BASE || 'https://cctvshoppee.onrender.com';

const ClientArrow = ({ className, onClick, direction }) => (
  <button
    type="button"
    className={className}
    onClick={onClick}
    aria-label={direction === 'prev' ? 'Previous brands' : 'Next brands'}
    style={{
      position: 'absolute',
      top: '50%',
      [direction === 'prev' ? 'left' : 'right']: '-14px',
      transform: 'translateY(-50%)',
      zIndex: 5,
      width: '34px',
      height: '34px',
      borderRadius: '50%',
      border: '1px solid #CBD5E1',
      backgroundColor: '#FFFFFF',
      color: '#0F172A',
      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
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

function Clients({ noContainer = false, maxWidth = '1380px' }) {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/api/clients/store/default`);
      const result = await response.json();
      if (result.success) {
        setClients(result.data || []);
      } else {
        setError(result.message || 'Failed to load clients');
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Network error: Unable to fetch clients');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return `${API_BASE}/${cleanPath}`;
  };

  if (loading || error || clients.length === 0) {
    return null;
  }

  const desktopSlides = clients.length > 1 ? Math.min(4, clients.length - 1) : 1;

  const brandSliderSettings = {
    dots: false,
    infinite: clients.length > desktopSlides,
    speed: 600,
    slidesToShow: desktopSlides,
    slidesToScroll: 1,
    arrows: clients.length > 1,
    prevArrow: <ClientArrow direction="prev" />,
    nextArrow: <ClientArrow direction="next" />,
    autoplay: clients.length > 1,
    autoplaySpeed: 2400,
    pauseOnHover: true,
    swipeToSlide: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: Math.min(3, Math.max(1, clients.length - 1)) } },
      { breakpoint: 640, settings: { slidesToShow: Math.min(2, Math.max(1, clients.length - 1)) } },
      { breakpoint: 420, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section style={{ marginTop: '14px' }}>
      <style>{`
        .cctv-clients-slider .slick-prev:before,
        .cctv-clients-slider .slick-next:before {
          display: none;
        }
        .cctv-clients-slider .slick-list {
          margin: 0 -8px;
        }
        .cctv-clients-slider .slick-slide > div {
          padding: 0 8px;
          box-sizing: border-box;
        }
        .cctv-client-tile {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 86px;
          background-color: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 10px 16px;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }
        .cctv-client-tile:hover {
          background-color: #FFFFFF;
          border-color: #93C5FD;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08);
        }
      `}</style>
      <div className={noContainer ? '' : 'container'} style={noContainer ? { width: '100%' } : { maxWidth }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            padding: '22px 26px',
          }}
        >
          <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h5 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
              Trusted Brands &amp; Partners
            </h5>
            <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
              100% Genuine Products
            </span>
          </div>

          <div className="cctv-clients-slider" style={{ position: 'relative', padding: '0 8px' }}>
            <Slider {...brandSliderSettings}>
              {clients.map((client) => (
                <div key={client._id}>
                  <a
                    href={client.websiteUrl || '#'}
                    target={client.websiteUrl ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="cctv-client-tile"
                  >
                    <img
                      src={getImageUrl(client.image)}
                      alt={client.altText || client.name}
                      style={{ maxWidth: '140px', maxHeight: '58px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </a>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Clients;
