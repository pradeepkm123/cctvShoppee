import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../Image/logo.png';
import '../Pages/Home.css';

function Footer() {
  const accountLinks = [
    { label: 'My Account', to: '/account' },
    { label: 'Order History', to: '/orders' },
    { label: 'Wishlist', to: '/wishlist' },
    { label: 'Exclusive Offers', to: '/offers' },
    { label: 'Shipping Info', to: '/shipping' },
    { label: 'Cancellation & Return', to: '/cancellation-return' },
  ];

  const infoLinks = [
    { label: 'All Products', to: '/product' },
    { label: 'About Us', to: '/about' },
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms & Conditions', to: '/term-conditions' },
    { label: 'Contact Us', to: '/contact' },
  ];

  return (
    <footer style={{ backgroundColor: '#484848', color: '#FFFFFF' }}>
      <style>{`
        .cctv-footer-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #E2E8F0;
          font-size: 13.5px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.18s ease, transform 0.18s ease;
        }
        .cctv-footer-link:hover {
          color: #FED200;
          transform: translateX(3px);
        }
        .cctv-social-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background-color: rgba(255, 255, 255, 0.10);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 19px;
          text-decoration: none;
          transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .cctv-social-btn:hover {
          background-color: #FED200;
          border-color: #FED200;
          color: #1E293B;
        }
      `}</style>

      {/* Main Footer Columns */}
      <div style={{ padding: '48px 0 34px' }}>
        <div className="container">
          <div className="row g-4">
            {/* Brand & About */}
            <div className="col-lg-4 col-md-6">
              <Link to="/" style={{ display: 'inline-block', marginBottom: '14px' }}>
                <img
                  src={Logo}
                  alt="CCTV Shoppee"
                  style={{ maxWidth: '215px', width: '100%', height: 'auto', objectFit: 'contain' }}
                />
              </Link>
              <p
                style={{
                  color: '#D1D5DB',
                  fontSize: '13.5px',
                  lineHeight: 1.65,
                  marginBottom: '18px',
                  maxWidth: '330px',
                }}
              >
                Your trusted destination for HD &amp; IP CCTV cameras, wireless smart security,
                DVR/NVR recorders, and installation accessories across India.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <a
                  href="https://www.facebook.com/CCTVONLINESHOPPE/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="cctv-social-btn"
                >
                  <i className="lab la-facebook-f"></i>
                </a>
                <a
                  href="https://www.instagram.com/cctv_shoppe/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="cctv-social-btn"
                >
                  <i className="lab la-instagram"></i>
                </a>
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="cctv-social-btn"
                >
                  <i className="lab la-youtube"></i>
                </a>
              </div>
            </div>

            {/* My Account */}
            <div className="col-lg-2 col-md-6 col-6">
              <h5
                style={{
                  color: '#FED200',
                  fontSize: '15px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  marginBottom: '16px',
                }}
              >
                My Account
              </h5>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {accountLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="cctv-footer-link">
                      <i className="las la-angle-right" style={{ fontSize: '11px', color: '#FED200' }}></i>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Information */}
            <div className="col-lg-3 col-md-6 col-6">
              <h5
                style={{
                  color: '#FED200',
                  fontSize: '15px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  marginBottom: '16px',
                }}
              >
                Information
              </h5>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {infoLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="cctv-footer-link">
                      <i className="las la-angle-right" style={{ fontSize: '11px', color: '#FED200' }}></i>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Talk To Us */}
            <div className="col-lg-3 col-md-6">
              <h5
                style={{
                  color: '#FED200',
                  fontSize: '15px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  marginBottom: '16px',
                }}
              >
                Talk To Us
              </h5>

              <div
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#CBD5E1', marginBottom: '2px' }}>
                  Got Questions? Call us
                </div>
                <a
                  href="tel:+917418667333"
                  style={{
                    color: '#FED200',
                    fontSize: '17px',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                >
                  +91 7418667333
                </a>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px' }}>
                <a
                  href="mailto:sales@cctvshoppee.com"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    color: '#E2E8F0',
                    textDecoration: 'none',
                  }}
                >
                  <i className="las la-envelope" style={{ fontSize: '18px', color: '#FED200', flexShrink: 0 }}></i>
                  <span>sales@cctvshoppee.com</span>
                </a>

                <a
                  href="https://maps.google.com/?q=173,+NEW+MILITARY+ROAD,+KANNIGAPURAM,+TNHB+MIG+V+BLOCK,+AVADI,+TAMIL+NADU+-+600054"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    color: '#E2E8F0',
                    textDecoration: 'none',
                    lineHeight: 1.5,
                  }}
                >
                  <i className="las la-map-marker" style={{ fontSize: '18px', color: '#FED200', marginTop: '2px', flexShrink: 0 }}></i>
                  <span>
                    173, New Military Road, Kannigapuram, TNHB MIG V Block, Avadi, Tamil Nadu - 600054
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Payment Bar */}
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderTop: '1px solid rgba(255, 255, 255, 0.14)',
          padding: '16px 0',
        }}
      >
        <div className="container">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <p style={{ margin: 0, fontSize: '13px', color: '#CBD5E1' }}>
              © {new Date().getFullYear()} All Rights Reserved |{' '}
              <Link to="/" style={{ color: '#FED200', fontWeight: 700, textDecoration: 'none' }}>
                CCTV SHOPPEE
              </Link>
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {['UPI', 'Razorpay', 'Cards', 'NetBanking', 'COD'].map((method) => (
                <span
                  key={method}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#F8FAFC',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    borderRadius: '6px',
                    padding: '3px 9px',
                    letterSpacing: '0.3px',
                  }}
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
