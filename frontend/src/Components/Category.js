import React, { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('https://cctvshoppee.onrender.com/api/categories');
        setCategories(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const toCategoryPath = (cat) =>
    `/product?category=${encodeURIComponent(cat.name || cat.slug)}`;

  const categorySliderSettings = {
    dots: false,
    infinite: categories.length > 5,
    speed: 500,
    slidesToShow: Math.min(5, Math.max(1, categories.length)),
    slidesToScroll: 1,
    arrows: categories.length > 5,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: Math.min(4, Math.max(1, categories.length)) } },
      { breakpoint: 992, settings: { slidesToShow: Math.min(3, Math.max(1, categories.length)) } },
      { breakpoint: 576, settings: { slidesToShow: Math.min(2, Math.max(1, categories.length)) } },
    ],
  };

  if (loading || error || categories.length === 0) return null;

  return (
    <section style={{ padding: '26px 0 12px' }}>
      <div className="container">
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
          <h3 style={{ margin: 0, fontSize: '21px', fontWeight: 700, color: '#0F172A' }}>
            Shop by Category
          </h3>
          <Link
            to="/category"
            style={{
              fontSize: '13.5px',
              fontWeight: 700,
              color: '#2874F0',
              textDecoration: 'none',
            }}
          >
            View All Categories →
          </Link>
        </div>

        <Slider {...categorySliderSettings}>
          {categories.map((category, index) => (
            <div key={category._id || index} style={{ padding: '0 8px' }}>
              <Link
                to={toCategoryPath(category)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  padding: '16px 12px',
                  margin: '0 6px',
                  textDecoration: 'none',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
              >
                <div
                  style={{
                    width: '92px',
                    height: '92px',
                    borderRadius: '50%',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={`https://cctvshoppee.onrender.com${category.image}`}
                    alt={category.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    onError={(e) => {
                      e.currentTarget.src = '/no-image.png';
                    }}
                  />
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: '4px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {category.name}
                </div>
                <span
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: '#2874F0',
                    backgroundColor: '#EFF6FF',
                    borderRadius: '999px',
                    padding: '2px 10px',
                  }}
                >
                  {category.productCount || 0} {category.productCount === 1 ? 'Product' : 'Products'}
                </span>
              </Link>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}

export default Category;
