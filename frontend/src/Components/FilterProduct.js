import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import HomeProductCard from './HomeProductCard';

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

  const visibleProducts = products.slice(0, 6);

  return (
    <section style={{ padding: '10px 0 36px' }}>
      <div className="container">
        <div className="row g-4 align-items-start">
          {/* Category Filter Card matching #484848 & #FED200 Brand Palette */}
          <div className="col-lg-3">
            <div
              style={{
                backgroundColor: '#484848',
                color: '#FFFFFF',
                borderRadius: '16px',
                padding: '22px 20px',
                boxShadow: '0 6px 20px rgba(15, 23, 42, 0.1)',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  color: '#FED200',
                  marginBottom: '6px',
                }}
              >
                Quick Browse
              </span>
              <h4 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 800, color: '#FFFFFF' }}>
                Explore by Category
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  style={{
                    textAlign: 'left',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 12px',
                    fontSize: '13.5px',
                    fontWeight: !selectedCategory ? 700 : 500,
                    backgroundColor: !selectedCategory ? '#FED200' : 'rgba(255, 255, 255, 0.08)',
                    color: !selectedCategory ? '#1E293B' : '#F1F5F9',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>All Products</span>
                  <i className="las la-angle-right" style={{ fontSize: '13px' }}></i>
                </button>

                {categories.map((category, index) => {
                  const isActive = selectedCategory === category.name;
                  return (
                    <button
                      key={category._id || index}
                      type="button"
                      onClick={() => setSelectedCategory(category.name)}
                      style={{
                        textAlign: 'left',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '9px 12px',
                        fontSize: '13.5px',
                        fontWeight: isActive ? 700 : 500,
                        backgroundColor: isActive ? '#FED200' : 'rgba(255, 255, 255, 0.08)',
                        color: isActive ? '#1E293B' : '#F1F5F9',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>{category.name}</span>
                      <i className="las la-angle-right" style={{ fontSize: '13px' }}></i>
                    </button>
                  );
                })}
              </div>

              <Link
                to={
                  selectedCategory
                    ? `/product?category=${encodeURIComponent(selectedCategory)}`
                    : '/product'
                }
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  backgroundColor: '#2874F0',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <span>View More Products</span>
                <i className="las la-arrow-right"></i>
              </Link>
            </div>
          </div>

          {/* Right Product Showcase */}
          <div className="col-lg-9">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <h4 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>
                {selectedCategory || 'All CCTV & Security Products'}
              </h4>
              <Link
                to="/product"
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#2874F0',
                  textDecoration: 'none',
                }}
              >
                Open Shop Grid →
              </Link>
            </div>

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
                Loading products...
              </div>
            ) : visibleProducts.length > 0 ? (
              <div className="row g-3">
                {visibleProducts.map((product) => (
                  <div className="col-xl-4 col-sm-6" key={product._id}>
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
                  color: '#64748B',
                }}
              >
                No products found for this category.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FilterProduct;
