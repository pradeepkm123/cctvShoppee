import React from 'react';

const HIGHLIGHTS = [
  {
    icon: 'las la-shipping-fast',
    title: 'Free Delivery',
    subtitle: 'Free shipping on orders over ₹500',
  },
  {
    icon: 'las la-undo-alt',
    title: 'Easy Returns',
    subtitle: 'Hassle-free replacement guarantee',
  },
  {
    icon: 'las la-tags',
    title: 'Coupons & SuperCoins',
    subtitle: 'Extra savings on every CCTV order',
  },
  {
    icon: 'las la-headset',
    title: '24/7 Expert Support',
    subtitle: 'Call +91 7418667333 anytime',
  },
];

function ServicesProvider() {
  return (
    <section style={{ padding: '18px 0 24px' }}>
      <div className="container">
        <div className="row g-3">
          {HIGHLIGHTS.map((item) => (
            <div className="col-lg-3 col-sm-6" key={item.title}>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  height: '100%',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: '#EFF6FF',
                    color: '#2874F0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '23px',
                    flexShrink: 0,
                  }}
                >
                  <i className={item.icon}></i>
                </div>
                <div>
                  <h5 style={{ margin: '0 0 2px', fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
                    {item.title}
                  </h5>
                  <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B', lineHeight: 1.35 }}>
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ServicesProvider;
