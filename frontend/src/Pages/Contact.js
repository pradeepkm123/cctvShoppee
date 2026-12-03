import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';

function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [remember, setRemember] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('contact_saved_info') || 'null');
      if (saved) {
        setForm((prev) => ({ ...prev, name: saved.name || '', email: saved.email || '' }));
        setRemember(true);
      }
    } catch (_) {}
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    if (remember) {
      localStorage.setItem(
        'contact_saved_info',
        JSON.stringify({ name: form.name.trim(), email: form.email.trim() })
      );
    } else {
      localStorage.removeItem('contact_saved_info');
    }

    setSubmitted(true);
    toast.success('Thank you! Your message has been received. Our team will contact you shortly.');
    setForm((prev) => ({
      ...prev,
      subject: '',
      message: '',
    }));
  };

  const infoCards = [
    {
      title: 'Call Us',
      primary: '+91 7418667333',
      secondary: 'Mon – Sat, 9:30 AM – 7:00 PM',
      href: 'tel:+917418667333',
      icon: 'las la-phone-volume',
      bg: '#EFF6FF',
      color: '#2563EB',
    },
    {
      title: 'Email Support',
      primary: 'sales@cctvshoppee.com',
      secondary: 'We reply within 24 business hours',
      href: 'mailto:sales@cctvshoppee.com',
      icon: 'las la-envelope',
      bg: '#F0FDF4',
      color: '#16A34A',
    },
    {
      title: 'Visit Our Store',
      primary: 'Avadi, Tamil Nadu - 600054',
      secondary: '173, New Military Road, Kannigapuram, TNHB MIG V Block',
      href: 'https://maps.google.com/?q=173,+NEW+MILITARY+ROAD,+KANNIGAPURAM,+TNHB+MIG+V+BLOCK,+AVADI,+TAMIL+NADU+-+600054',
      icon: 'las la-map-marker-alt',
      bg: '#FFFBEB',
      color: '#D97706',
      external: true,
    },
  ];

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <ToastContainer position="bottom-right" autoClose={2500} />

      <main style={{ flex: 1, paddingBottom: '48px' }}>
        <div className="container" style={{ maxWidth: '1260px', paddingTop: '20px' }}>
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>Contact Us</span>
          </nav>

          {/* Hero Banner Card */}
          <div
            style={{
              background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
              borderRadius: '14px',
              padding: '32px 28px',
              marginBottom: '20px',
              color: '#FFFFFF',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              boxShadow: '0 6px 20px rgba(15, 23, 42, 0.12)',
            }}
          >
            <div style={{ maxWidth: '640px' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  backgroundColor: 'rgba(254, 210, 0, 0.16)',
                  color: '#FED200',
                  border: '1px solid rgba(254, 210, 0, 0.35)',
                  borderRadius: '999px',
                  padding: '4px 12px',
                  marginBottom: '10px',
                }}
              >
                24/7 Security &amp; Sales Support
              </span>
              <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800, color: '#FFFFFF' }}>
                Keep in Touch with CCTV Shoppee
              </h1>
              <p style={{ margin: '8px 0 0', fontSize: '14px', color: '#CBD5E1', lineHeight: 1.55 }}>
                Need help choosing the right camera setup, tracking an order, or scheduling bulk installation? Send us a message and our specialists will get back to you.
              </p>
            </div>
            <a
              href="tel:+917418667333"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#FED200',
                color: '#0F172A',
                fontWeight: 700,
                fontSize: '14px',
                padding: '11px 20px',
                borderRadius: '10px',
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <i className="las la-phone" style={{ fontSize: '18px' }}></i>
              Call +91 7418667333
            </a>
          </div>

          {/* Quick Contact Info Cards */}
          <div className="row g-3 mb-4">
            {infoCards.map((card) => (
              <div className="col-lg-4 col-md-6" key={card.title}>
                <a
                  href={card.href}
                  target={card.external ? '_blank' : undefined}
                  rel={card.external ? 'noreferrer' : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    height: '100%',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '18px 20px',
                    textDecoration: 'none',
                    color: 'inherit',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 18px rgba(15, 23, 42, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 6px rgba(15, 23, 42, 0.04)';
                  }}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      backgroundColor: card.bg,
                      color: card.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '22px',
                      flexShrink: 0,
                    }}
                  >
                    <i className={card.icon}></i>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A', margin: '2px 0' }}>
                      {card.primary}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#64748B', lineHeight: 1.45 }}>
                      {card.secondary}
                    </div>
                  </div>
                </a>
              </div>
            ))}
          </div>

          {/* Main 2-Column Contact Form & Map */}
          <div className="row g-4">
            {/* Left: Contact Form */}
            <div className="col-lg-7">
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '26px',
                  height: '100%',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <h2 style={{ fontSize: '19px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                  Send Us a Message
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', marginBottom: '20px' }}>
                  Fill out the form below and our support team will respond as soon as possible.
                </p>

                {submitted && (
                  <div
                    style={{
                      backgroundColor: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      color: '#15803D',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      marginBottom: '18px',
                    }}
                  >
                    ✔ Thanks for reaching out! We have received your message.
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="contact-name" className="form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        className="form-control"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        style={{ borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px' }}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email" className="form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        className="form-control"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        style={{ borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px' }}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-phone" className="form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        Phone Number (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        className="form-control"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                        style={{ borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px' }}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-subject" className="form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        name="subject"
                        type="text"
                        className="form-control"
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="Order, Product Inquiry, Installation..."
                        style={{ borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px' }}
                      />
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message" className="form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                        Your Message *
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows="5"
                        className="form-control"
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                        required
                        style={{ borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px' }}
                      />
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          id="contact-remember"
                          type="checkbox"
                          className="form-check-input"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                        <label htmlFor="contact-remember" className="form-check-label" style={{ fontSize: '12.5px', color: '#64748B' }}>
                          Save my name and email in this browser for next time.
                        </label>
                      </div>
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        style={{
                          backgroundColor: '#2874F0',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '11px 24px',
                          fontSize: '14px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <i className="las la-paper-plane" style={{ fontSize: '17px' }}></i>
                        Send Message
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* Right: Map + Social Links */}
            <div className="col-lg-5 d-flex flex-column gap-3">
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  flex: 1,
                  minHeight: '300px',
                }}
              >
                <iframe
                  title="CCTV Shoppee Store Location"
                  src="https://maps.google.com/maps?q=173+NEW+MILITARY+ROAD+KANNIGAPURAM+AVADI+TAMIL+NADU+600054&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '320px', display: 'block' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '18px 22px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                    Connect on Social Media
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    Follow us for new camera launches &amp; offers
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <a
                    href="https://www.facebook.com/CCTVONLINESHOPPE/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    <i className="fa-brands fa-facebook-f"></i>
                  </a>
                  <a
                    href="https://www.instagram.com/cctv_shoppe/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: '#FDF2F8',
                      color: '#DB2777',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    <i className="fa-brands fa-instagram"></i>
                  </a>
                  <a
                    href="https://www.youtube.com/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: '#FEF2F2',
                      color: '#DC2626',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textDecoration: 'none',
                    }}
                  >
                    <i className="fa-brands fa-youtube"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;
