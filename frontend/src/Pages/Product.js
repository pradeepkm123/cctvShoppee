import React, { useState, useEffect, useCallback, useContext } from 'react';
import axios from 'axios';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { WishlistContext } from '../Components/WishlistContext';
import '../Pages/Home.css';

const API_BASE = 'https://cctvshoppee.onrender.com/api';
const FILE_HOST = 'https://cctvshoppee.onrender.com';

const INITIAL_FILTERS = {
  productType: [],
  nightVersion: [],
  cameraType: [],
  audioChannel: [],
  megaPixel: [],
  brand: [],
};

const FILTER_GROUPS = [
  { key: 'productType', label: 'Product Type', options: ['HD', 'wireless'], twoCol: true },
  {
    key: 'nightVersion',
    label: 'Night Vision',
    options: ['24/7 Full Color', 'Smart Dual Color', 'Normal IR'],
    twoCol: false,
  },
  { key: 'cameraType', label: 'Camera Type', options: ['Demo', 'Bullet'], twoCol: true },
  {
    key: 'audioChannel',
    label: 'Audio Channel',
    options: ['Build in Speaker', 'In Bulit Audio', 'Without Audio'],
    twoCol: false,
  },
  {
    key: 'megaPixel',
    label: 'Mega Pixel',
    options: ['1 MP', '2 MP', '2.4 MP', '4 MP', '5 MP', '8 MP'],
    twoCol: true,
  },
  { key: 'brand', label: 'Brand', options: ['secura', 'coloron'], twoCol: true },
];

const toAbsUrl = (u) => {
  if (!u) return '';
  let s = String(u).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.toLowerCase().startsWith('uploads/')) {
    s = 'uploads/' + s.replace(/^\/+/, '');
  }
  return `${FILE_HOST}/${s}`;
};

const extractUserId = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return payload.userId || payload.id || payload._id || null;
  } catch {
    return null;
  }
};

function Product() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('Default Sorting');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [addingCartId, setAddingCartId] = useState(null);
  const [addingWishlistId, setAddingWishlistId] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const { updateWishlistCount } = useContext(WishlistContext) || {};

  const itemsPerPage = 12;
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const category = queryParams.get('category');

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      let url = `${API_BASE}/products`;
      if (category) {
        url += `?category=${encodeURIComponent(category)}`;
      }
      const response = await axios.get(url);
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchProducts();
    setCurrentPage(1);
  }, [fetchProducts]);

  useEffect(() => {
    const fetchWishlist = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setWishlistIds([]);
        return;
      }
      const userId = extractUserId(token) || localStorage.getItem('userId');
      if (!userId) return;
      try {
        const res = await axios.get(`${API_BASE}/wishlist/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const list = Array.isArray(res.data) ? res.data : [];
        const ids = list
          .map((item) => String(item.productId?._id || item.productId || item._id || ''))
          .filter(Boolean);
        setWishlistIds(ids);
        if (updateWishlistCount) updateWishlistCount(list.length);
      } catch (err) {
        console.error('Error fetching wishlist:', err);
      }
    };
    fetchWishlist();
  }, [updateWishlistCount]);

  const toggleFilterOption = (groupKey, option) => {
    setFilters((prev) => {
      const current = prev[groupKey] || [];
      const exists = current.includes(option);
      const next = exists ? current.filter((item) => item !== option) : [...current, option];
      return { ...prev, [groupKey]: next };
    });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const activeFilterEntries = Object.entries(filters).flatMap(([key, values]) =>
    values.map((val) => ({ key, value: val }))
  );

  const matchesGroup = (selectedList, productVal) => {
    if (!selectedList.length) return true;
    const normalizedVal = String(productVal || '').trim().toLowerCase();
    return selectedList.some((opt) => opt.trim().toLowerCase() === normalizedVal);
  };

  const applyFilters = (list) => {
    let filtered = list.filter(
      (product) =>
        matchesGroup(filters.productType, product.productType) &&
        matchesGroup(filters.nightVersion, product.nightVersion) &&
        matchesGroup(filters.cameraType, product.cameraType) &&
        matchesGroup(filters.audioChannel, product.audioChannel) &&
        matchesGroup(filters.megaPixel, product.megaPixel) &&
        matchesGroup(filters.brand, product.brand)
    );

    switch (sortBy) {
      case 'Low to High':
        filtered = [...filtered].sort((a, b) => (a.newPrice || 0) - (b.newPrice || 0));
        break;
      case 'High to Low':
        filtered = [...filtered].sort((a, b) => (b.newPrice || 0) - (a.newPrice || 0));
        break;
      case 'New Added':
        filtered = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'On Sale':
        filtered = filtered.filter((product) => (product.oldPrice || 0) > (product.newPrice || 0));
        break;
      default:
        filtered = [...filtered].sort((a, b) => (a.newPrice || 0) - (b.newPrice || 0));
        break;
    }

    return filtered;
  };

  const filteredProducts = applyFilters(products);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleAddToCart = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.info('Please log in to add items to your cart');
      navigate('/login');
      return;
    }
    try {
      setAddingCartId(productId);
      await axios.post(
        `${API_BASE}/cart/add`,
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingCartId(null);
    }
  };

  const handleToggleWishlist = async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.info('Please log in to save items to your wishlist');
      navigate('/login');
      return;
    }
    const userId = extractUserId(token) || localStorage.getItem('userId');
    if (!userId) {
      toast.error('User session not found. Please log in again.');
      return;
    }
    const idStr = String(productId);
    const currentlyWishlisted = wishlistIds.includes(idStr);
    try {
      setAddingWishlistId(productId);
      if (currentlyWishlisted) {
        await axios.post(
          `${API_BASE}/wishlist/remove`,
          { userId, productId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setWishlistIds((prev) => {
          const next = prev.filter((id) => id !== idStr);
          if (updateWishlistCount) updateWishlistCount(next.length);
          return next;
        });
        toast.info('Removed from wishlist');
      } else {
        const { data } = await axios.post(
          `${API_BASE}/wishlist/add`,
          { userId, productId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setWishlistIds((prev) => {
          const next = prev.includes(idStr) ? prev : [...prev, idStr];
          if (updateWishlistCount) updateWishlistCount(next.length);
          return next;
        });
        if (data?.message === 'Product already in wishlist') {
          toast.info('Already in your wishlist');
        } else {
          toast.success('Added to wishlist!');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setAddingWishlistId(null);
    }
  };

  const renderFilterSections = () => (
    <div>
      {FILTER_GROUPS.map((group, groupIdx) => {
        const selected = filters[group.key] || [];
        return (
          <div
            key={group.key}
            style={{
              paddingBottom: groupIdx < FILTER_GROUPS.length - 1 ? '10px' : 0,
              marginBottom: groupIdx < FILTER_GROUPS.length - 1 ? '10px' : 0,
              borderBottom: groupIdx < FILTER_GROUPS.length - 1 ? '1px solid #F1F5F9' : 'none',
            }}
          >
            <div
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: '6px',
              }}
            >
              {group.label}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: group.twoCol ? 'repeat(2, minmax(0, 1fr))' : '1fr',
                gap: '4px 8px',
              }}
            >
              {group.options.map((option) => {
                const checked = selected.includes(option);
                return (
                  <label
                    key={option}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      margin: 0,
                      padding: '2px 0',
                      fontSize: '12.5px',
                      color: checked ? '#2874F0' : '#475569',
                      fontWeight: checked ? 600 : 400,
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFilterOption(group.key, option)}
                      style={{
                        width: '14px',
                        height: '14px',
                        accentColor: '#2874F0',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {option}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  const startResult = filteredProducts.length === 0 ? 0 : indexOfFirstItem + 1;
  const endResult = Math.min(indexOfLastItem, filteredProducts.length);

  return (
    <div style={{ backgroundColor: '#F5F7FA', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @media (min-width: 992px) {
          .tp-shop-area {
            overflow-x: clip;
          }
          .shop-split-row {
            align-items: flex-start;
          }
          .shop-left-fixed {
            position: sticky;
            top: 90px;
          }
          .shop-right-scroll {
            position: sticky;
            top: 90px;
            max-height: calc(100vh - 115px);
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            scrollbar-color: #cbd5e1 transparent;
          }
          .shop-right-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .shop-right-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .shop-right-scroll::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 999px;
          }
          .shop-right-scroll::-webkit-scrollbar-thumb:hover {
            background-color: #94a3b8;
          }
        }
      `}</style>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '48px' }}>
        {/* Breadcrumb */}
        <section
          className="breadcrumb__area include-bg"
          style={{ backgroundColor: '#F5F7FA', paddingTop: '30px', paddingBottom: '18px' }}
        >
          <div className="container">
            <div className="row">
              <div className="col-xxl-12">
                <div className="breadcrumb__content p-relative z-index-1">
                  <h3 className="breadcrumb__title" style={{ marginBottom: '4px' }}>
                    {category ? `${category}` : 'Shop Grid'}
                  </h3>
                  <div className="breadcrumb__list">
                    <span><Link to="/">Home</Link></span>
                    <span>Shop Grid</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Split Layout: Fixed Left Filters + Scrollable Right Product Grid */}
        <section className="tp-shop-area" style={{ paddingTop: '4px' }}>
          <div className="container">
            <div className="row g-4 shop-split-row">
              {/* Left Side: Fixed Filters Card (Desktop) */}
              <div className="col-lg-3 d-none d-lg-block shop-left-fixed">
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
                    padding: '16px 18px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '10px',
                      marginBottom: '12px',
                      borderBottom: '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="las la-sliders-h" style={{ fontSize: '18px', color: '#2874F0' }}></i>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Filters</span>
                      {activeFilterEntries.length > 0 && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            backgroundColor: '#EFF6FF',
                            color: '#2874F0',
                            borderRadius: '999px',
                            padding: '1px 7px',
                          }}
                        >
                          {activeFilterEntries.length}
                        </span>
                      )}
                    </div>

                    {activeFilterEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        style={{
                          border: 'none',
                          background: 'none',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {renderFilterSections()}
                </div>
              </div>

              {/* Right Side: Scrollable Product Showcase */}
              <div className="col-lg-9 col-12">
                <div
                  className="shop-right-scroll"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
                    padding: '18px 20px',
                  }}
                >
                  {/* Top Bar */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      paddingBottom: '14px',
                      marginBottom: '16px',
                      borderBottom: '1px solid #E2E8F0',
                    }}
                  >
                    <div style={{ fontSize: '13.5px', color: '#475569', fontWeight: 500 }}>
                      {filteredProducts.length > 0 ? (
                        <>
                          Showing <strong>{startResult}–{endResult}</strong> of{' '}
                          <strong>{filteredProducts.length}</strong> results
                        </>
                      ) : (
                        <>Showing <strong>0</strong> of <strong>0</strong> results</>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <select
                        value={sortBy}
                        onChange={(e) => {
                          setSortBy(e.target.value);
                          setCurrentPage(1);
                        }}
                        aria-label="Sort products"
                        className="form-select form-select-sm"
                        style={{
                          minWidth: '175px',
                          borderRadius: '8px',
                          borderColor: '#CBD5E1',
                          fontSize: '13px',
                          fontWeight: 600,
                          color: '#0F172A',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="Default Sorting">Default Sorting</option>
                        <option value="Low to High">Price: Low to High</option>
                        <option value="High to Low">Price: High to Low</option>
                        <option value="New Added">New Added</option>
                        <option value="On Sale">On Sale</option>
                      </select>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary d-lg-none"
                        onClick={() => setIsFilterOpen(true)}
                        style={{ borderRadius: '8px', fontWeight: 600 }}
                      >
                        <i className="las la-filter me-1"></i>
                        Filter
                      </button>
                    </div>
                  </div>

                  {/* Active Filter Chips */}
                  {activeFilterEntries.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '16px',
                      }}
                    >
                      {activeFilterEntries.map((entry) => (
                        <button
                          key={`${entry.key}-${entry.value}`}
                          type="button"
                          onClick={() => toggleFilterOption(entry.key, entry.value)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            backgroundColor: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            color: '#1D4ED8',
                            borderRadius: '999px',
                            padding: '4px 10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          <span>{entry.value}</span>
                          <i className="las la-times" style={{ fontSize: '12px' }}></i>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: '4px 6px',
                        }}
                      >
                        Clear all
                      </button>
                    </div>
                  )}

                  {/* Product Grid */}
                  {loading ? (
                    <div style={{ textAlign: 'center', padding: '64px 20px', color: '#64748B' }}>
                      <div className="spinner-border text-primary" role="status"></div>
                      <p style={{ marginTop: '12px', fontSize: '14px' }}>Loading products...</p>
                    </div>
                  ) : currentItems.length > 0 ? (
                    <div className="row g-3">
                      {currentItems.map((product) => {
                        const newPrice = Number(product.newPrice || 0);
                        const oldPrice = Number(product.oldPrice || 0);
                        const discountPct =
                          oldPrice > newPrice
                            ? Math.round(((oldPrice - newPrice) / oldPrice) * 100)
                            : 0;

                        return (
                          <div className="col-xl-4 col-md-6 col-sm-6" key={product._id}>
                            <div
                              style={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: '12px',
                                border: '1px solid #E2E8F0',
                                backgroundColor: '#FFFFFF',
                                overflow: 'hidden',
                                transition: 'box-shadow 0.2s ease',
                              }}
                            >
                              {/* Thumbnail */}
                              <div
                                style={{
                                  position: 'relative',
                                  backgroundColor: '#F8FAFC',
                                  height: '200px',
                                  padding: '14px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderBottom: '1px solid #F1F5F9',
                                }}
                              >
                                {discountPct > 0 && (
                                  <span
                                    style={{
                                      position: 'absolute',
                                      top: '10px',
                                      left: '10px',
                                      backgroundColor: '#16A34A',
                                      color: '#FFFFFF',
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      padding: '2px 8px',
                                      borderRadius: '999px',
                                    }}
                                  >
                                    {discountPct}% OFF
                                  </span>
                                )}

                                {(() => {
                                  const isWishlisted = wishlistIds.includes(String(product._id));
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleWishlist(product._id)}
                                      disabled={addingWishlistId === product._id}
                                      title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                                      aria-label={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                                      style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        border: isWishlisted ? '1px solid #FECACA' : '1px solid #E2E8F0',
                                        backgroundColor: isWishlisted ? '#FEF2F2' : '#FFFFFF',
                                        color: isWishlisted ? '#EF4444' : '#94A3B8',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        fontSize: '16px',
                                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
                                      }}
                                    >
                                      <i className={isWishlisted ? 'las la-heart' : 'lar la-heart'}></i>
                                    </button>
                                  );
                                })()}

                                <Link
                                  to={`/product/${product._id}`}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <img
                                    src={toAbsUrl(product.image)}
                                    alt={product.name}
                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                    onError={(e) => {
                                      e.currentTarget.src = '/no-image.png';
                                    }}
                                  />
                                </Link>
                              </div>

                              {/* Content */}
                              <div
                                style={{
                                  flex: 1,
                                  padding: '14px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <div>
                                  <div
                                    style={{
                                      fontSize: '11.5px',
                                      fontWeight: 600,
                                      color: '#64748B',
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.4px',
                                      marginBottom: '4px',
                                    }}
                                  >
                                    {typeof product.category === 'string' && product.category
                                      ? product.category
                                      : product.brand || 'CCTV Camera'}
                                  </div>

                                  <Link
                                    to={`/product/${product._id}`}
                                    style={{
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      color: '#0F172A',
                                      lineHeight: 1.4,
                                      textDecoration: 'none',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                      minHeight: '39px',
                                    }}
                                  >
                                    {product.name}
                                  </Link>

                                  <div style={{ color: '#F59E0B', fontSize: '12px', marginTop: '6px' }}>
                                    <i className="fa-solid fa-star me-1"></i>
                                    <i className="fa-solid fa-star me-1"></i>
                                    <i className="fa-solid fa-star me-1"></i>
                                    <i className="fa-solid fa-star me-1"></i>
                                    <i className="fa-solid fa-star"></i>
                                  </div>
                                </div>

                                <div style={{ marginTop: '12px' }}>
                                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '10px' }}>
                                    <span style={{ fontSize: '17px', fontWeight: 800, color: '#2874F0' }}>
                                      ₹{newPrice.toLocaleString('en-IN')}
                                    </span>
                                    {oldPrice > newPrice && (
                                      <span
                                        style={{
                                          fontSize: '12.5px',
                                          color: '#94A3B8',
                                          textDecoration: 'line-through',
                                        }}
                                      >
                                        ₹{oldPrice.toLocaleString('en-IN')}
                                      </span>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleAddToCart(product._id)}
                                    disabled={addingCartId === product._id}
                                    style={{
                                      width: '100%',
                                      height: '36px',
                                      border: 'none',
                                      borderRadius: '8px',
                                      backgroundColor: addingCartId === product._id ? '#60A5FA' : '#2874F0',
                                      color: '#FFFFFF',
                                      fontSize: '13px',
                                      fontWeight: 600,
                                      cursor: addingCartId === product._id ? 'not-allowed' : 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '6px',
                                    }}
                                  >
                                    <i className="las la-shopping-cart" style={{ fontSize: '16px' }}></i>
                                    {addingCartId === product._id ? 'Adding...' : 'Add to Cart'}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '64px 20px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '12px',
                        border: '1px dashed #CBD5E1',
                      }}
                    >
                      <i
                        className="las la-search"
                        style={{ fontSize: '46px', color: '#94A3B8', display: 'block', marginBottom: '10px' }}
                      ></i>
                      <h5 style={{ margin: '0 0 6px', fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                        No products found
                      </h5>
                      <p style={{ margin: '0 0 16px', fontSize: '13.5px', color: '#64748B' }}>
                        Try clearing or adjusting your selected filters to see more CCTV products.
                      </p>
                      {activeFilterEntries.length > 0 && (
                        <button
                          type="button"
                          onClick={clearAllFilters}
                          className="btn btn-primary btn-sm px-4"
                          style={{
                            backgroundColor: '#2874F0',
                            borderColor: '#2874F0',
                            borderRadius: '8px',
                            fontWeight: 600,
                          }}
                        >
                          Reset All Filters
                        </button>
                      )}
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginTop: '22px',
                        paddingTop: '16px',
                        borderTop: '1px solid #E2E8F0',
                      }}
                    >
                      <nav aria-label="Page navigation">
                        <ul className="pagination pagination-sm mb-0" style={{ gap: '4px' }}>
                          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button
                              type="button"
                              className="page-link"
                              onClick={() => currentPage > 1 && paginate(currentPage - 1)}
                              disabled={currentPage === 1}
                              style={{ borderRadius: '6px' }}
                            >
                              Previous
                            </button>
                          </li>
                          {Array.from({ length: totalPages }, (_, index) => (
                            <li key={index} className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}>
                              <button
                                type="button"
                                onClick={() => paginate(index + 1)}
                                className="page-link"
                                style={{
                                  borderRadius: '6px',
                                  backgroundColor: currentPage === index + 1 ? '#2874F0' : undefined,
                                  borderColor: currentPage === index + 1 ? '#2874F0' : undefined,
                                }}
                              >
                                {index + 1}
                              </button>
                            </li>
                          ))}
                          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button
                              type="button"
                              className="page-link"
                              onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
                              disabled={currentPage === totalPages}
                              style={{ borderRadius: '6px' }}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Filter Modal */}
        {isFilterOpen && (
          <div className="filter-modal-overlay" onClick={() => setIsFilterOpen(false)}>
            <div className="filter-modal" onClick={(e) => e.stopPropagation()}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '12px',
                  marginBottom: '12px',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <strong style={{ fontSize: '16px', color: '#0F172A' }}>Filters</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {activeFilterEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#DC2626',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    type="button"
                    className="filter-close-btn"
                    onClick={() => setIsFilterOpen(false)}
                    style={{ marginBottom: 0 }}
                  >
                    <i className="las la-times"></i>
                  </button>
                </div>
              </div>
              {renderFilterSections()}
            </div>
          </div>
        )}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default Product;
