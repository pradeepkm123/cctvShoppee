import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const API_BASE = process.env.REACT_APP_API_BASE || 'https://cctvshoppee.onrender.com';

function Clients() {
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

  const brandSliderSettings = {
    dots: false,
    infinite: clients.length > 4,
    speed: 500,
    slidesToShow: Math.min(5, Math.max(1, clients.length)),
    slidesToScroll: 1,
    arrows: clients.length > 4,
    autoplay: clients.length > 1,
    autoplaySpeed: 2800,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: Math.min(3, Math.max(1, clients.length)) } },
      { breakpoint: 600, settings: { slidesToShow: Math.min(2, Math.max(1, clients.length)) } },
    ],
  };

  if (loading || error || clients.length === 0) {
    return null;
  }

  return (
    <section style={{ marginTop: '14px' }}>
      <div className="container" style={{ maxWidth: '1380px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
            padding: '18px 22px',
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

          <Slider {...brandSliderSettings}>
            {clients.map((client) => (
              <div key={client._id} style={{ padding: '0 8px' }}>
                <a
                  href={client.websiteUrl || '#'}
                  target={client.websiteUrl ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '84px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '10px 16px',
                  }}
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
    </section>
  );
}

export default Clients;
