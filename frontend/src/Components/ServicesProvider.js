import React from 'react';

const SERVICE_ITEMS = [
  {
    icon: 'las la-shipping-fast',
    title: 'Free Delivery',
    subtitle: 'Free shipping on orders ₹500+',
    color: '#2874F0',
    bg: '#EFF6FF',
  },
  {
    icon: 'las la-undo-alt',
    title: 'Easy Return & Refund',
    subtitle: 'Hassle-free replacement policy',
    color: '#16A34A',
    bg: '#ECFDF5',
  },
  {
    icon: 'las la-coins',
    title: 'SuperCoins & Coupons',
    subtitle: 'Earn rewards & save on every order',
    color: '#D97706',
    bg: '#FFFBEB',
  },
  {
    icon: 'las la-headset',
    title: '24/7 Support',
    subtitle: 'Dedicated CCTV technical help',
    color: '#7C3AED',
    bg: '#F5F3FF',
  },
];

function ServicesProvider() {
  return (
    <section style={{ marginTop: '14px' }}>
      <div className="container" style={{ maxWidth: '1380px' }}>
        <div className="row g-3">
          {SERVICE_ITEMS.map((item) => (
            <div className="col-lg-3 col-sm-6" key={item.title}>
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  height: '100%',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    backgroundColor: item.bg,
                    color: item.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0,
                  }}
                >
                  <i className={item.icon}></i>
                </div>
                <div>
                  <h6 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
                    {item.title}
                  </h6>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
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
