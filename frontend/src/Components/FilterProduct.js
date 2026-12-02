import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import FlipkartProductCard from './FlipkartProductCard';

function FilterProduct() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('https://cctvshoppee.onrender.com/api/categories');
        setCategories(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = 'https://cctvshoppee.onrender.com/api/products';
        if (selectedCategory) {
          url += `?category=${encodeURIComponent(selectedCategory)}`;
        }
        const response = await axios.get(url);
        setProducts(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory]);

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
              gap: '10px',
              paddingBottom: '14px',
              marginBottom: '16px',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>
                Best of Security &amp; Surveillance
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
                Browse top-rated cameras by category
              </p>
            </div>

            <Link
              to={selectedCategory ? `/product?category=${encodeURIComponent(selectedCategory)}` : '/product'}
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

          <div className="row g-3 align-items-start">
            {/* Left Category Switcher Card */}
            <div className="col-lg-3">
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '16px',
                }}
              >
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                    marginBottom: '12px',
                  }}
                >
                  Select Category
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    style={{
                      textAlign: 'left',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: !selectedCategory ? '1px solid #BFDBFE' : '1px solid transparent',
                      backgroundColor: !selectedCategory ? '#EFF6FF' : 'transparent',
                      color: !selectedCategory ? '#2874F0' : '#334155',
                      fontWeight: !selectedCategory ? 700 : 500,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>All Products</span>
                    <i className="las la-angle-right" style={{ fontSize: '13px' }}></i>
                  </button>

                  {categories.map((cat, index) => {
                    const active = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat._id || index}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        style={{
                          textAlign: 'left',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: active ? '1px solid #BFDBFE' : '1px solid transparent',
                          backgroundColor: active ? '#EFF6FF' : 'transparent',
                          color: active ? '#2874F0' : '#334155',
                          fontWeight: active ? 700 : 500,
                          fontSize: '13.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span>{cat.name}</span>
                        <i className="las la-angle-right" style={{ fontSize: '13px' }}></i>
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/product"
                  style={{
                    marginTop: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#2874F0',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: '13px',
                    textDecoration: 'none',
                  }}
                >
                  Shop All Cameras
                  <i className="las la-arrow-right"></i>
                </Link>
              </div>
            </div>

            {/* Right Product Cards Grid */}
            <div className="col-lg-9">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748B' }}>
                  Loading products...
                </div>
              ) : products.length > 0 ? (
                <div className="row g-3">
                  {products.slice(0, 8).map((product) => (
                    <div className="col-xl-3 col-md-4 col-sm-6" key={product._id}>
                      <FlipkartProductCard product={product} />
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '44px 20px',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '10px',
                    color: '#64748B',
                  }}
                >
                  No products found for this category.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FilterProduct;
