import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../Image/logo.png';

function AuthLayout({
  panelTitle = 'Smart Security, Simplified.',
  panelSubtitle = 'Manage your CCTV orders, track live Razorpay refunds, save your wishlist, and get priority support.',
  children,
}) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F1F3F6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '940px' }}>
        {/* Back to Store Link */}
        <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#475569',
              fontSize: '13.5px',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <i className="las la-arrow-left"></i>
            Back to CCTV Shoppee
          </Link>
          <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
            <i className="las la-lock me-1" style={{ color: '#16A34A' }}></i>
            256-bit SSL Secured
          </span>
        </div>

        {/* Split Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
            overflow: 'hidden',
          }}
        >
          <div className="row g-0">
            {/* Left Brand Panel */}
            <div
              className="col-lg-5 d-none d-lg-flex flex-column justify-content-between"
              style={{
                background: 'linear-gradient(155deg, #0F172A 0%, #1E293B 60%, #1D4ED8 140%)',
                color: '#FFFFFF',
                padding: '38px 32px',
              }}
            >
              <div>
                <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '28px' }}>
                  <img
                    src={Logo}
                    alt="CCTV Shoppee"
                    style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
                  />
                </Link>

                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    backgroundColor: 'rgba(254, 210, 0, 0.16)',
                    color: '#FED200',
                    border: '1px solid rgba(254, 210, 0, 0.35)',
                    borderRadius: '999px',
                    padding: '3px 11px',
                    marginBottom: '14px',
                  }}
                >
                  CCTV Shoppee Account
                </span>

                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.28, marginBottom: '10px' }}>
                  {panelTitle}
                </h2>
                <p style={{ fontSize: '13.5px', color: '#CBD5E1', lineHeight: 1.6, marginBottom: '26px' }}>
                  {panelSubtitle}
                </p>

                <div className="d-flex flex-column gap-3">
                  {[
                    { icon: 'las la-shield-alt', text: '100% Genuine Warranty-Backed Hardware' },
                    { icon: 'las la-shipping-fast', text: 'Live Order & Razorpay Refund Tracking' },
                    { icon: 'las la-headset', text: 'Dedicated Installation & Tech Support' },
                  ].map((item) => (
                    <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#E2E8F0' }}>
                      <span
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FED200',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          flexShrink: 0,
                        }}
                      >
                        <i className={item.icon}></i>
                      </span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ fontSize: '12px', color: '#94A3B8', paddingTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                Trusted by 500+ businesses &amp; homeowners across India
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="col-lg-7" style={{ padding: '36px 34px' }}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
