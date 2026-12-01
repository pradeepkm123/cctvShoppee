import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';

const API_URL = process.env.REACT_APP_API_URL || 'https://cctvshoppee.onrender.com';

const MyOffers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchOffers = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`${API_URL}/api/offers/my-offers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOffers(response.data.offers || []);
      } catch (error) {
        console.error('Offer loading error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

  const getRemainingTime = (endDate) => {
    if (!endDate) return null;
    const endMs = new Date(endDate).getTime();
    if (Number.isNaN(endMs)) return null;
    const diff = Math.max(0, endMs - nowMs);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return {
      expired: diff <= 0,
      units: [
        { label: 'Day', value: String(days).padStart(2, '0') },
        { label: 'Hr', value: String(hours).padStart(2, '0') },
        { label: 'Min', value: String(minutes).padStart(2, '0') },
        { label: 'Sec', value: String(seconds).padStart(2, '0') },
      ],
    };
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2500);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <div>
      <Navbar />
      <main style={{ backgroundColor: '#F5F7FA', minHeight: '70vh', padding: '40px 15px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '26px', fontWeight: 700, color: '#111827', margin: 0 }}>
              Exclusive Offers For You
            </h2>
            <p style={{ color: '#6B7280', marginTop: '6px', fontSize: '14px' }}>
              Personalized discount coupons unlocked for your CCTV Shoppee account.
            </p>
          </div>

          {!localStorage.getItem('token') ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '50px 20px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              }}
            >
              <h4>Please log in to view your personalized offers</h4>
              <Link to="/login" className="btn btn-primary mt-3">
                Login Now
              </Link>
            </div>
          ) : loading ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '50px 20px',
                textAlign: 'center',
              }}
            >
              <h5>Loading offers...</h5>
            </div>
          ) : offers.length === 0 ? (
            <div
              style={{
                background: '#fff',
                borderRadius: '12px',
                padding: '60px 20px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              }}
            >
              <i
                className="las la-tags"
                style={{ fontSize: '48px', color: '#9CA3AF', display: 'block', marginBottom: '12px' }}
              ></i>
              <h4>No offers available currently</h4>
              <p style={{ color: '#6B7280' }}>
                Keep shopping with CCTV Shoppee to unlock exclusive coupons!
              </p>
              <Link to="/product" className="btn btn-primary mt-2">
                Browse Products
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
              }}
            >
              {offers.map((item) => {
                const offer = item.offerId;
                if (!offer) return null;

                const isCopied = copiedCode === offer.code;
                const remaining = getRemainingTime(offer.endDate);

                return (
                  <div
                    key={item._id}
                    style={{
                      padding: '22px',
                      border: '1px solid #E5E7EB',
                      borderRadius: '12px',
                      background: '#fff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ flex: '1 1 auto', minWidth: '180px' }}>
                          <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
                            {offer.title}
                          </h4>
                          {offer.description && (
                            <p style={{ fontSize: '14px', color: '#4B5563', marginBottom: '12px' }}>
                              {offer.description}
                            </p>
                          )}
                        </div>

                        {remaining && (
                          <div
                            style={{
                              background: remaining.expired
                                ? 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)'
                                : 'linear-gradient(135deg, #F0F7FF 0%, #E0EEFF 100%)',
                              border: `1px solid ${remaining.expired ? '#FECACA' : '#BFDBFE'}`,
                              borderRadius: '12px',
                              padding: '10px 14px',
                              marginLeft: 'auto',
                              flexShrink: 0,
                              boxShadow: '0 2px 6px rgba(37, 99, 235, 0.08)',
                            }}
                          >
                            <div
                              style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                color: remaining.expired ? '#B91C1C' : '#1D4ED8',
                                textTransform: 'uppercase',
                                letterSpacing: '0.6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '5px',
                                marginBottom: '8px',
                              }}
                            >
                              <i className="las la-clock" style={{ fontSize: '14px' }}></i>
                              {remaining.expired ? 'Offer Expired' : 'Valid Timing'}
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '5px',
                              }}
                            >
                              {remaining.units.map((unit, idx) => (
                                <React.Fragment key={unit.label}>
                                  <div
                                    style={{
                                      background: '#FFFFFF',
                                      border: `1px solid ${remaining.expired ? '#FCA5A5' : '#93C5FD'}`,
                                      borderRadius: '8px',
                                      padding: '5px 8px',
                                      minWidth: '44px',
                                      textAlign: 'center',
                                      boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
                                    }}
                                  >
                                    <div
                                      style={{
                                        fontSize: '15px',
                                        fontWeight: 800,
                                        lineHeight: 1.15,
                                        color: remaining.expired ? '#991B1B' : '#1E3A8A',
                                        fontVariantNumeric: 'tabular-nums',
                                      }}
                                    >
                                      {unit.value}
                                    </div>
                                    <div
                                      style={{
                                        fontSize: '9px',
                                        fontWeight: 700,
                                        color: '#64748B',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.4px',
                                        marginTop: '2px',
                                      }}
                                    >
                                      {unit.label}
                                    </div>
                                  </div>
                                  {idx < remaining.units.length - 1 && (
                                    <span
                                      style={{
                                        fontWeight: 800,
                                        fontSize: '14px',
                                        color: remaining.expired ? '#DC2626' : '#3B82F6',
                                        lineHeight: 1,
                                      }}
                                    >
                                      :
                                    </span>
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <h2 style={{ color: '#2874F0', fontWeight: 800, margin: '8px 0' }}>
                        {offer.discountType === 'percentage'
                          ? `${offer.discountValue}% OFF`
                          : `₹${offer.discountValue} OFF`}
                      </h2>
                      <p style={{ fontSize: '13px', color: '#6B7280', margin: '6px 0' }}>
                        Minimum purchase: <strong>₹{offer.minimumOrderAmount || 0}</strong>
                      </p>
                      {offer.maximumDiscount && (
                        <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0' }}>
                          Max discount: <strong>₹{offer.maximumDiscount}</strong>
                        </p>
                      )}
                    </div>

                    <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed #D1D5DB' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: '#F3F4F6',
                          padding: '8px 12px',
                          borderRadius: '8px',
                        }}
                      >
                        <strong style={{ letterSpacing: '1px', color: '#111827' }}>{offer.code}</strong>
                        <button
                          type="button"
                          onClick={() => copyCode(offer.code)}
                          className={`btn btn-sm ${isCopied ? 'btn-success' : 'btn-primary'}`}
                        >
                          {isCopied ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MyOffers;
