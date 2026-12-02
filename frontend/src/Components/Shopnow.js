import React from 'react';
import { Link } from 'react-router-dom';

function Shopnow() {
  return (
    <section style={{ marginTop: '14px' }}>
      <div className="container" style={{ maxWidth: '1380px' }}>
        <div className="row g-3">
          {/* Left Wide Promo Card */}
          <div className="col-lg-8">
            <div
              className="tp-banner-item tp-banner-height p-relative z-index-1 fix"
              style={{
                borderRadius: '12px',
                overflow: 'hidden',
                minHeight: '220px',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div className="tp-banner-thumb include-bg transition-3" id="banner1"></div>
              <div className="tp-banner-content" style={{ padding: '28px 30px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#FED200',
                    color: '#0F172A',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    marginBottom: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                  }}
                >
                  Mega Surveillance Sale
                </span>
                <h3 className="tp-banner-title" style={{ marginBottom: '14px' }}>
                  <Link to="/product" style={{ textDecoration: 'none', color: 'inherit' }}>
                    Smart CCTV <br /> Security Systems
                  </Link>
                </h3>
                <div className="tp-banner-btn">
                  <Link
                    to="/product"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      padding: '8px 16px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Shop Now
                    <i className="las la-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Promo Card */}
          <div className="col-lg-4">
            <div
              className="tp-banner-item tp-banner-item-sm tp-banner-height p-relative z-index-1 fix"
              style={{
                borderRadius: '12px',
                overflow: 'hidden',
                minHeight: '220px',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div className="tp-banner-thumb include-bg transition-3" id="banner2"></div>
              <div className="tp-banner-content" style={{ padding: '28px 26px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    marginBottom: '10px',
                    textTransform: 'uppercase',
                  }}
                >
                  Night Vision Pro
                </span>
                <h3 className="tp-banner-title" style={{ marginBottom: '14px' }}>
                  <Link to="/product" style={{ textDecoration: 'none', color: 'inherit' }}>
                    24/7 Smart <br /> Security Cameras
                  </Link>
                </h3>
                <div className="tp-banner-btn">
                  <Link
                    to="/product"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      padding: '8px 16px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    Explore
                    <i className="las la-arrow-right"></i>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Shopnow;
