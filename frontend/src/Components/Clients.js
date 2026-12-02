import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const API_BASE = process.env.REACT_APP_API_BASE || 'https://cctvshoppee.onrender.com';

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/api/clients/store/default`);
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setClients(result.data);
      } else {
        setError(result.message || 'Failed to load clients');
      }
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Unable to fetch brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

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
    arrows: false,
    autoplay: clients.length > 4,
    autoplaySpeed: 2800,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: Math.min(3, Math.max(1, clients.length)) } },
      { breakpoint: 600, settings: { slidesToShow: Math.min(2, Math.max(1, clients.length)) } },
    ],
  };

  if (loading || error || clients.length === 0) return null;

  return (
    <section style={{ padding: '16px 0 42px' }}>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>
            Trusted Brands &amp; Partners
          </h4>
        </div>

        <Slider {...brandSliderSettings}>
          {clients.map((client) => (
            <div key={client._id} style={{ padding: '0 6px' }}>
              <a
                href={client.websiteUrl || '#'}
                target={client.websiteUrl ? '_blank' : undefined}
                rel={client.websiteUrl ? 'noopener noreferrer' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '96px',
                  margin: '0 6px',
                  padding: '14px 18px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <img
                  src={getImageUrl(client.image)}
                  alt={client.altText || client.name}
                  style={{
                    maxWidth: '140px',
                    maxHeight: '64px',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/140x64/F8FAFC/64748B?text=Partner';
                  }}
                />
              </a>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}

export default Clients;
