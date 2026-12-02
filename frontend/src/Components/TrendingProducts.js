import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import HomeProductCard from './HomeProductCard';

const TABS = [
  { key: 'new', label: 'New' },
  { key: 'featured', label: 'Featured' },
  { key: 'top-sellers', label: 'Top Sellers' },
];

function TrendingProducts() {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('new');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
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
      String(product?.productTab || '').toLowerCase() === activeTab &&
      product?.isTrending === true
  );

  return (
    <section style={{ padding: '16px 0 36px' }}>
      <div className="container">
        {/* Header & Tab Pills */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#0F172A' }}>
              Trending Products
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748B' }}>
              Popular security cameras &amp; surveillance systems picked for you
            </p>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#FFFFFF',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
            }}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: isActive ? '#484848' : 'transparent',
                    color: isActive ? '#FED200' : '#475569',
                    transition: 'all 0.18s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px solid #E2E8F0',
              padding: '48px 20px',
              textAlign: 'center',
              color: '#64748B',
            }}
          >
            Loading trending products...
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="row g-3">
            {filteredProducts.map((product) => (
              <div key={product._id} className="col-xl-3 col-lg-4 col-sm-6">
                <HomeProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px dashed #CBD5E1',
              padding: '44px 20px',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: '0 0 12px', color: '#64748B', fontSize: '14px' }}>
              No trending products found in this tab right now.
            </p>
            <Link
              to="/product"
              className="btn btn-sm btn-primary px-4"
              style={{ borderRadius: '8px', fontWeight: 600 }}
            >
              Browse All Products
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default TrendingProducts;
