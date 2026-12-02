import React from 'react';
import { Link } from 'react-router-dom';

function Shopnow() {
  return (
    <section style={{ padding: '6px 0 34px' }}>
      <div className="container">
        <div className="row g-3">
          {/* Primary Promo Banner */}
          <div className="col-lg-8">
            <div
              className="p-relative overflow-hidden"
              style={{
                borderRadius: '16px',
                minHeight: '220px',
                position: 'relative',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)',
                border: '1px solid #E2E8F0',
              }}
            >
              <div
                className="tp-banner-thumb include-bg transition-3"
                id="banner1"
                style={{ position: 'absolute', inset: 0 }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(90deg, rgba(15, 23, 42, 0.82) 0%, rgba(15, 23, 42, 0.45) 55%, rgba(15, 23, 42, 0.12) 100%)',
                }}
              />
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  padding: '32px 30px',
                  maxWidth: '420px',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: '#FED200',
                    color: '#1E293B',
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '10px',
                  }}
                >
                  Complete Surveillance
                </span>
                <h3 style={{ margin: '0 0 10px', fontSize: '26px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.25 }}>
                  Smart CCTV <br /> Security Systems
                </h3>
                <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#E2E8F0' }}>
                  HD, IP &amp; Night-Vision kits built for homes and businesses.
                </p>
                <Link
                  to="/product"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#2874F0',
                    color: '#FFFFFF',
                    padding: '9px 18px',
                    borderRadius: '8px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  Shop Now
                  <i className="las la-arrow-right" style={{ fontSize: '15px' }}></i>
                </Link>
              </div>
            </div>
          </div>

          {/* Secondary Promo Banner */}
          <div className="col-lg-4">
            <div
              className="p-relative overflow-hidden"
              style={{
                borderRadius: '16px',
                minHeight: '220px',
                position: 'relative',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)',
                border: '1px solid #E2E8F0',
              }}
            >
              <div
                className="tp-banner-thumb include-bg transition-3"
                id="banner2"
                style={{ position: 'absolute', inset: 0 }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(135deg, rgba(15, 23, 42, 0.82) 0%, rgba(15, 23, 42, 0.35) 100%)',
                }}
              />
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  padding: '32px 26px',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    textTransform: 'uppercase',
                    marginBottom: '10px',
                  }}
                >
                  Color Night Vision
                </span>
                <h3 style={{ margin: '0 0 18px', fontSize: '23px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.25 }}>
                  24/7 Smart <br /> Security Cameras
                </h3>
                <Link
                  to="/product"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#FED200',
                    color: '#1E293B',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  Explore Cameras
                  <i className="las la-arrow-right" style={{ fontSize: '15px' }}></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Shopnow;
