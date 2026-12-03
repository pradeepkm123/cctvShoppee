import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import Clients from '../Components/Clients';
import cctvFallbackImg from '../Image/cctv.png';
import { toProductImageUrl } from '../Components/FlipkartProductCard';

const CERTIFICATIONS = [
  {
    title: 'BIS Certified (Bureau of Indian Standards)',
    desc: 'Compliant with IS 13252 electronic safety standards for critical surveillance hardware.',
    icon: 'las la-shield-alt',
  },
  {
    title: 'ISO 9001:2015 Quality Management',
    desc: 'Strict precision fabrication, lens calibration, and multi-stage burn-in test protocols.',
    icon: 'las la-award',
  },
  {
    title: 'FCC & CE Electromagnetic Safety',
    desc: 'Zero electromagnetic interference with server rooms, commercial offices, or banking grids.',
    icon: 'las la-microchip',
  },
  {
    title: 'RoHS Eco-Compliant Engineering',
    desc: 'Hazard-free materials engineered for extended 24/7 continuous operation in harsh climates.',
    icon: 'las la-leaf',
  },
  {
    title: 'Electronic & Surge Protection',
    desc: 'Built-in lightning and voltage surge protection for uninterrupted outdoor monitoring.',
    icon: 'las la-bolt',
  },
  {
    title: 'ONVIF Compliant Interoperability',
    desc: 'Universal Profile S/G/T compatibility across enterprise NVRs, VMS, and network switches.',
    icon: 'las la-layer-group',
  },
  {
    title: 'Encrypted Streams & Privacy',
    desc: 'Stringent firmware encryption, tamper-proof video streams, and secure remote mobile access.',
    icon: 'las la-lock',
  },
  {
    title: 'IP67 & IK10 Weather & Vandal-Proof',
    desc: 'Hermetic dust and monsoon rain sealing combined with impact-resistant housing.',
    icon: 'las la-cloud-rain',
  },
];

const REGIONS = [
  { name: 'Chennai & Avadi HQ', role: 'Central Dispatch & Warehouse', phone: '+91 7418667333' },
  { name: 'Bengaluru Hub', role: 'Karnataka Regional Distribution', phone: 'Authorized Partner' },
  { name: 'Hyderabad Hub', role: 'Telangana & AP Corridor', phone: 'Authorized Partner' },
  { name: 'Delhi NCR Hub', role: 'North India Express Supply', phone: 'Authorized Partner' },
  { name: 'Gujarat Hub', role: 'West India Industrial Supply', phone: 'Authorized Partner' },
  { name: 'Kerala & Odisha', role: 'Coastal & East Dealer Network', phone: 'Authorized Partner' },
];

const INSTALLATION_FEATURES = [
  {
    title: 'Comprehensive Site Survey & Lens Planning',
    desc: 'Blind-spot mapping, focal length calculation, night-vision planning, and neat cable routing.',
    icon: 'las la-camera',
  },
  {
    title: 'Industrial-Grade Mounting & Cabling',
    desc: 'Concealed wiring, weatherproof IP66 junction boxes, high-gauge RG59/Cat6 shielded conduits.',
    icon: 'las la-tools',
  },
  {
    title: 'NVR Network Setup & Remote Mobile View',
    desc: 'Secure P2P/static IP setup, motion-detection alerts, cloud backup, and multi-user mobile viewing.',
    icon: 'las la-mobile',
  },
  {
    title: 'Preventative AMC & Priority Support',
    desc: 'Annual maintenance support, scheduled health checks, firmware updates, and rapid assistance.',
    icon: 'las la-headset',
  },
];

const LOGISTICS_FEATURES = [
  {
    title: 'Same-Day & Priority Warehouse Dispatch',
    desc: 'Fast dispatch from our Tamil Nadu warehouse via trusted express courier and cargo partners.',
    icon: 'las la-shipping-fast',
  },
  {
    title: '100% Insured & Shock-Proof Packaging',
    desc: 'Anti-static bubble wrapping, reinforced corrugated cartons, and tamper-evident security tape.',
    icon: 'las la-box',
  },
  {
    title: 'Direct Doorstep Reach Across India',
    desc: 'Coverage spanning Tier-1 metros, commercial centers, and residential pincodes nationwide.',
    icon: 'las la-map-marked-alt',
  },
  {
    title: 'Real-Time Consignment Tracking',
    desc: 'Live order timeline, SMS/WhatsApp updates, and transparent delivery coordination.',
    icon: 'las la-route',
  },
];

function About() {
  const [heroProduct, setHeroProduct] = useState(null);

  useEffect(() => {
    let active = true;
    axios
      .get('https://cctvshoppee.onrender.com/api/products')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.products || [];
        const withImage = list.find((p) => p?.image) || list[0] || null;
        if (withImage) setHeroProduct(withImage);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const heroImageSrc = heroProduct?.image
    ? toProductImageUrl(heroProduct.image)
    : cctvFallbackImg;

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, paddingBottom: '56px' }}>
        <div className="container" style={{ maxWidth: '1280px', paddingTop: '20px' }}>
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>About Us</span>
          </nav>

          {/* 1. Hero Section */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '38px 36px',
              marginBottom: '20px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    backgroundColor: '#EFF6FF',
                    color: '#2874F0',
                    border: '1px solid #BFDBFE',
                    borderRadius: '999px',
                    padding: '4px 12px',
                    marginBottom: '14px',
                  }}
                >
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#2874F0' }} />
                  Proven Surveillance Excellence
                </span>

                <h1 style={{ fontSize: '34px', fontWeight: 800, color: '#0F172A', lineHeight: 1.2, marginBottom: '14px' }}>
                  Trusted <span style={{ color: '#2874F0' }}>Surveillance &amp; CCTV</span> Solutions Across India.
                </h1>

                <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, maxWidth: '580px', marginBottom: '22px' }}>
                  Delivering precision-engineered CCTV cameras, smart Wi-Fi security systems, DVRs/NVRs, and complete monitoring hardware that protect homes, businesses, and institutions.
                </p>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '24px' }}>
                  <Link
                    to="/contact"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '14px',
                      padding: '11px 22px',
                      borderRadius: '999px',
                      textDecoration: 'none',
                    }}
                  >
                    Let&apos;s Connect <i className="las la-arrow-right"></i>
                  </Link>
                  <Link
                    to="/product"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#F8FAFC',
                      color: '#0F172A',
                      border: '1px solid #CBD5E1',
                      fontWeight: 600,
                      fontSize: '14px',
                      padding: '11px 22px',
                      borderRadius: '999px',
                      textDecoration: 'none',
                    }}
                  >
                    Explore Products
                  </Link>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '14px', borderTop: '1px solid #F1F5F9' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['la-shield-alt', 'la-award', 'la-check-circle', 'la-lock'].map((icon) => (
                      <span
                        key={icon}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: '#EFF6FF',
                          color: '#2874F0',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          border: '1px solid #DBEAFE',
                        }}
                      >
                        <i className={`las ${icon}`}></i>
                      </span>
                    ))}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    <strong style={{ color: '#0F172A', display: 'block' }}>Countless Installations. One Trusted Name.</strong>
                    Serving residences, retail chains, warehouses &amp; enterprises across India.
                  </div>
                </div>
              </div>

              <div className="col-lg-5 text-center">
                <Link
                  to={heroProduct?._id ? `/product/${heroProduct._id}` : '/product'}
                  title={heroProduct?.name || 'Explore CCTV Cameras'}
                  style={{
                    position: 'relative',
                    width: '290px',
                    height: '290px',
                    margin: '0 auto',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, #EFF6FF 0%, #F8FAFC 65%, #FFFFFF 100%)',
                    border: '1px dashed #BFDBFE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                  }}
                >
                  <div
                    style={{
                      width: '216px',
                      height: '216px',
                      borderRadius: '50%',
                      border: '1px solid #DBEAFE',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '18px',
                      boxShadow: '0 14px 30px rgba(40, 116, 240, 0.12)',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={heroImageSrc}
                      alt={heroProduct?.name || 'CCTV Surveillance Camera'}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 8px 14px rgba(15, 23, 42, 0.14))',
                      }}
                      onError={(e) => {
                        e.currentTarget.src = cctvFallbackImg;
                      }}
                    />
                  </div>
                </Link>
              </div>
            </div>
          </section>

          {/* 2. Why Professionals Trust Us + Connected Security */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '32px 36px',
              marginBottom: '20px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-5">
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '14px',
                    padding: '24px',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#2874F0', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '14px' }}>
                    Connected Security Ecosystem
                  </div>
                  <div className="row g-2">
                    {[
                      { label: 'Homes & Apartments', icon: 'las la-home' },
                      { label: 'Commercial Retail', icon: 'las la-store' },
                      { label: 'Industrial & Plants', icon: 'las la-industry' },
                      { label: 'Gated Communities', icon: 'las la-building' },
                      { label: 'Warehouses', icon: 'las la-warehouse' },
                      { label: 'Smart Campuses', icon: 'las la-university' },
                    ].map((sector) => (
                      <div className="col-6" key={sector.label}>
                        <div
                          style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            color: '#1E293B',
                          }}
                        >
                          <i className={sector.icon} style={{ color: '#2874F0', fontSize: '18px' }}></i>
                          <span>{sector.label}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-lg-7">
                <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                  Why Professionals Trust CCTV Shoppee?
                </h2>
                <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '22px' }}>
                  Genuine multi-brand hardware, transparent pricing, verified warranty coverage, and dedicated post-sales support.
                </p>
                <div className="row g-3">
                  {[
                    { num: '10K+', label: 'CCTV cameras & kits delivered across India', icon: 'las la-shield-alt' },
                    { num: '500+', label: 'businesses, offices & homes secured', icon: 'las la-users' },
                    { num: '100%', label: 'genuine warranty-backed products', icon: 'las la-certificate' },
                  ].map((stat) => (
                    <div className="col-md-4 col-sm-6" key={stat.num}>
                      <div
                        style={{
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          padding: '18px',
                          height: '100%',
                        }}
                      >
                        <i className={stat.icon} style={{ fontSize: '24px', color: '#2874F0', marginBottom: '6px' }}></i>
                        <div style={{ fontSize: '28px', fontWeight: 800, color: '#2874F0', lineHeight: 1.1 }}>
                          {stat.num}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '4px', lineHeight: 1.4 }}>
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 3. Quality Standards & Certifications */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '32px 30px',
              marginBottom: '20px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div style={{ marginBottom: '22px' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  backgroundColor: '#EFF6FF',
                  color: '#2874F0',
                  borderRadius: '999px',
                  padding: '3px 10px',
                  marginBottom: '8px',
                }}
              >
                Quality &amp; Compliance
              </span>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Quality Standards &amp; Certifications
              </h2>
              <p style={{ fontSize: '13.5px', color: '#64748B', margin: '4px 0 0' }}>
                Validated for high-security deployments across Indian homes, offices, and industries.
              </p>
            </div>

            <div className="row g-3">
              {CERTIFICATIONS.map((cert) => (
                <div className="col-xl-3 col-lg-4 col-md-6" key={cert.title}>
                  <div
                    style={{
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '18px',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '10px',
                          backgroundColor: '#2874F0',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          marginBottom: '12px',
                        }}
                      >
                        <i className={cert.icon}></i>
                      </div>
                      <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                        {cert.title}
                      </h3>
                      <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: 1.5, marginBottom: '12px' }}>
                        {cert.desc}
                      </p>
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#16A34A', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <i className="las la-check-circle"></i> Verified Standard
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Pan-India Distribution & Network */}
          <section
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '32px 30px',
              marginBottom: '20px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-6">
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    backgroundColor: '#EFF6FF',
                    color: '#2874F0',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    marginBottom: '8px',
                  }}
                >
                  Pan-India Distribution Network
                </span>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '10px' }}>
                  Nationwide Supply &amp; Dealer Network Across India
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: 1.6, marginBottom: '18px' }}>
                  Operating from our Avadi, Chennai headquarters, CCTV Shoppee supplies precision-engineered surveillance cameras, DVRs, NVRs, hard disks, and accessories across all major Indian corridors.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', color: '#334155' }}>
                  <div><strong style={{ color: '#0F172A' }}>Central HQ:</strong> 173, New Military Road, Avadi, Chennai - 600054</div>
                  <div><strong style={{ color: '#0F172A' }}>Key Corridors:</strong> Tamil Nadu · Bengaluru · Hyderabad · Delhi NCR · Gujarat · Odisha</div>
                  <div><strong style={{ color: '#0F172A' }}>Support:</strong> Rapid equipment dispatch &amp; remote technical assistance</div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="row g-2">
                  {REGIONS.map((region) => (
                    <div className="col-sm-6" key={region.name}>
                      <div
                        style={{
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '10px',
                          padding: '12px 14px',
                        }}
                      >
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2874F0' }} />
                          {region.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{region.role}</div>
                        <div style={{ fontSize: '11.5px', color: '#2874F0', fontWeight: 600, marginTop: '3px' }}>{region.phone}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5. Installation & Logistics Two-Column Cards */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '16px',
                  padding: '28px',
                  height: '100%',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    backgroundColor: '#EFF6FF',
                    color: '#2874F0',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    marginBottom: '8px',
                  }}
                >
                  End-to-End Customer Solutions
                </span>
                <h2 style={{ fontSize: '21px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                  CCTV Installation &amp; Complete Service
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '18px' }}>
                  Turnkey site feasibility, precision mounting, and 24/7 after-sales support.
                </p>
                <div className="d-flex flex-column gap-3">
                  {INSTALLATION_FEATURES.map((item) => (
                    <div key={item.title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          backgroundColor: '#EFF6FF',
                          color: '#2874F0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          flexShrink: 0,
                        }}
                      >
                        <i className={item.icon}></i>
                      </div>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                        <div style={{ fontSize: '12.5px', color: '#64748B', lineHeight: 1.45 }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '16px',
                  padding: '28px',
                  height: '100%',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    backgroundColor: '#FFFBEB',
                    color: '#D97706',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    marginBottom: '8px',
                  }}
                >
                  Pan-India Logistics Partner
                </span>
                <h2 style={{ fontSize: '21px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
                  Fast, Insured &amp; Tamper-Proof Delivery
                </h2>
                <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '18px' }}>
                  Safe, timely doorstep delivery of cameras, recorders, and accessories across every pincode.
                </p>
                <div className="d-flex flex-column gap-3">
                  {LOGISTICS_FEATURES.map((item) => (
                    <div key={item.title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          backgroundColor: '#FFFBEB',
                          color: '#D97706',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          flexShrink: 0,
                        }}
                      >
                        <i className={item.icon}></i>
                      </div>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>{item.title}</div>
                        <div style={{ fontSize: '12.5px', color: '#64748B', lineHeight: 1.45 }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Trusted Brands & Partners */}
          <div style={{ marginTop: '20px' }}>
            <Clients noContainer />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default About;
