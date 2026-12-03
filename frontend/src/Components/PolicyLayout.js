import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const POLICY_LINKS = [
  { label: 'Terms & Conditions', path: '/term-conditions', icon: 'las la-balance-scale' },
  { label: 'Privacy Policy', path: '/privacy-policy', icon: 'las la-user-shield' },
  { label: 'Cancellation & Return', path: '/cancellation-return', icon: 'las la-undo-alt' },
  { label: 'Shipping Policy', path: '/shipping', icon: 'las la-shipping-fast' },
];

function PolicyLayout({ title, badge, lastUpdated, intro, sections = [], currentPath }) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, paddingBottom: '56px' }}>
        <div className="container" style={{ maxWidth: '1240px', paddingTop: '20px' }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#64748B',
              marginBottom: '16px',
            }}
          >
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>{title}</span>
          </nav>

          {/* Hero Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
              borderRadius: '14px',
              padding: '28px 30px',
              marginBottom: '20px',
              color: '#FFFFFF',
              boxShadow: '0 6px 20px rgba(15, 23, 42, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
              <div>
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
                    padding: '3px 12px',
                    marginBottom: '10px',
                  }}
                >
                  {badge || 'Legal & Policies'}
                </span>
                <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800, color: '#FFFFFF' }}>
                  {title}
                </h1>
              </div>

              {lastUpdated && (
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: '#E2E8F0',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    borderRadius: '999px',
                    padding: '5px 14px',
                  }}
                >
                  <i className="las la-calendar me-1"></i>
                  Last Updated: {lastUpdated}
                </span>
              )}
            </div>

            {/* Policy Switcher Pills */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '18px' }}>
              {POLICY_LINKS.map((item) => {
                const active = item.path === currentPath;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      borderRadius: '999px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      backgroundColor: active ? '#FED200' : 'rgba(255, 255, 255, 0.08)',
                      color: active ? '#0F172A' : '#E2E8F0',
                      border: active ? '1px solid #FED200' : '1px solid rgba(255, 255, 255, 0.14)',
                    }}
                  >
                    <i className={item.icon}></i>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="row g-4 align-items-start">
            {/* Left Sticky Table of Contents */}
            <div className="col-lg-3 d-none d-lg-block" style={{ position: 'sticky', top: '90px' }}>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>
                  On This Page
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '62vh', overflowY: 'auto' }}>
                  {sections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      style={{
                        textAlign: 'left',
                        border: 'none',
                        backgroundColor: 'transparent',
                        color: '#334155',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        padding: '6px 8px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease, color 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#EFF6FF';
                        e.currentTarget.style.color = '#2874F0';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = '#334155';
                      }}
                    >
                      {sec.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Document Content */}
            <div className="col-lg-9">
              {intro && (
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '22px 24px',
                    marginBottom: '16px',
                    fontSize: '14px',
                    color: '#334155',
                    lineHeight: 1.7,
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  {intro}
                </div>
              )}

              <div className="d-flex flex-column gap-3">
                {sections.map((sec) => (
                  <section
                    key={sec.id}
                    id={sec.id}
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '22px 24px',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                      scrollMarginTop: '100px',
                    }}
                  >
                    {sec.groupLabel && (
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.6px',
                          color: '#2874F0',
                          marginBottom: '6px',
                        }}
                      >
                        {sec.groupLabel}
                      </div>
                    )}
                    <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', marginBottom: '10px' }}>
                      {sec.title}
                    </h2>
                    <div style={{ fontSize: '14px', color: '#475569', lineHeight: 1.75 }}>
                      {sec.content}
                    </div>
                  </section>
                ))}
              </div>

              {/* Help CTA */}
              <div
                style={{
                  backgroundColor: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '12px',
                  padding: '20px 24px',
                  marginTop: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                    Have questions about our policies?
                  </div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>
                    Reach out to our support team at support@cctvshoppee.com or +91 7418667333.
                  </div>
                </div>
                <Link
                  to="/contact"
                  style={{
                    backgroundColor: '#2874F0',
                    color: '#FFFFFF',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    padding: '9px 18px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                  }}
                >
                  Contact Support
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default PolicyLayout;
