import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import FlipkartProductCard from './FlipkartProductCard';

function TrendingProducts() {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('new');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('https://cctvshoppee.onrender.com/api/products');
        if (Array.isArray(response.data)) {
          setProducts(response.data);
        } else if (Array.isArray(response.data?.products)) {
          setProducts(response.data.products);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (product) =>
      product?.productTab?.toLowerCase() === activeTab && product?.isTrending === true
  );

  // Show tab items if available, otherwise fall back cleanly to trending or latest products
  const displayProducts =
    filteredProducts.length > 0
      ? filteredProducts
      : products.filter((p) => p?.isTrending).length > 0
      ? products.filter((p) => p?.isTrending).slice(0, 4)
      : products.slice(0, 4);

  const tabs = [
    { id: 'new', label: 'New Arrivals' },
    { id: 'featured', label: 'Featured' },
    { id: 'top-sellers', label: 'Top Sellers' },
  ];

  return (
    <section style={{ marginTop: '14px' }}>
      <div className="container" style={{ maxWidth: '1380px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
            padding: '18px 20px 22px',
          }}
        >
          {/* Shelf Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              paddingBottom: '14px',
              marginBottom: '16px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>
                Trending Deals &amp; Cameras
              </h3>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  backgroundColor: '#FFF7ED',
                  color: '#EA580C',
                  border: '1px solid #FED7AA',
                  borderRadius: '999px',
                  padding: '2px 9px',
                }}
              >
                Hot Picks
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        border: active ? '1px solid #2874F0' : '1px solid #E2E8F0',
                        backgroundColor: active ? '#EFF6FF' : '#FFFFFF',
                        color: active ? '#2874F0' : '#475569',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        padding: '5px 12px',
                        borderRadius: '999px',
                        cursor: 'pointer',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <Link
                to="/product"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: '#2874F0',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  padding: '6px 14px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                }}
              >
                View All
                <i className="las la-angle-right" style={{ fontSize: '13px' }}></i>
              </Link>
            </div>
          </div>

          {/* Products Row */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
              Loading trending cameras...
            </div>
          ) : displayProducts.length > 0 ? (
            <div className="row g-3">
              {displayProducts.slice(0, 8).map((product) => (
                <div key={product._id} className="col-xl-3 col-lg-3 col-md-4 col-sm-6">
                  <FlipkartProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '32px 20px', color: '#64748B' }}>
              No trending products available right now.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default TrendingProducts;
