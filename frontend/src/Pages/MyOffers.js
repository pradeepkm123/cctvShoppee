import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import CouponTicketCard from '../Components/CouponTicketCard';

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
                gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
                gap: '20px',
              }}
            >
              {offers.map((item) => {
                const offer = item.offerId;
                if (!offer) return null;

                const isCopied = copiedCode === offer.code;
                const remaining = getRemainingTime(offer.endDate);
                const stubLabel =
                  offer.discountType === 'percentage'
                    ? `${offer.discountValue}% OFF`
                    : `₹${offer.discountValue} OFF`;
                const highlightText =
                  offer.discountType === 'percentage'
                    ? `Get ${offer.discountValue}% OFF${
                        offer.maximumDiscount ? ` (up to ₹${offer.maximumDiscount})` : ''
                      } on your order!`
                    : `Save ₹${offer.discountValue} on this order!`;
                const cardDescription =
                  offer.description ||
                  `Use code ${offer.code} & get ${
                    offer.discountType === 'percentage'
                      ? `${offer.discountValue}%`
                      : `Flat ₹${offer.discountValue}`
                  } off on orders above ₹${offer.minimumOrderAmount || 0}.`;

                const moreDetails = [
                  offer.title ? `Offer: ${offer.title}` : null,
                  `Minimum purchase: ₹${offer.minimumOrderAmount || 0}`,
                  offer.maximumDiscount ? `Maximum discount: ₹${offer.maximumDiscount}` : null,
                  'Apply this coupon code during Checkout to avail instant savings.',
                ].filter(Boolean);

                const countdownBadge = remaining ? (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: remaining.expired ? '#FEF2F2' : '#EFF6FF',
                      border: `1px solid ${remaining.expired ? '#FECACA' : '#BFDBFE'}`,
                      borderRadius: '8px',
                      padding: '4px 8px',
                    }}
                  >
                    <i
                      className="las la-clock"
                      style={{
                        fontSize: '13px',
                        color: remaining.expired ? '#DC2626' : '#2563EB',
                      }}
                    ></i>
                    {remaining.units.map((unit, idx) => (
                      <React.Fragment key={unit.label}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            color: remaining.expired ? '#991B1B' : '#1E3A8A',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {unit.value}
                          <span style={{ fontSize: '9px', fontWeight: 700, color: '#64748B', marginLeft: '1px' }}>
                            {unit.label.charAt(0)}
                          </span>
                        </span>
                        {idx < remaining.units.length - 1 && (
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#60A5FA' }}>:</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : null;

                return (
                  <CouponTicketCard
                    key={item._id}
                    code={offer.code}
                    stubLabel={stubLabel}
                    title={offer.title}
                    highlightText={highlightText}
                    description={cardDescription}
                    moreDetails={moreDetails}
                    actionLabel={isCopied ? 'COPIED ✓' : 'COPY CODE'}
                    onAction={() => copyCode(offer.code)}
                    actionColor={isCopied ? '#16A34A' : '#FC570B'}
                    rightHeaderExtra={countdownBadge}
                    notchColor="#F5F7FA"
                  />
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
