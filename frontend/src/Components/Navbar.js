// src/Components/Navbar.js
import React, { useState, useEffect, useContext, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import CartDialog from './CartDialog';
import Logo from '../Image/logo.png';
import { WishlistContext } from '../Components/WishlistContext';
import NotificationBell from './NotificationBell';

const API_BASE = 'https://cctvshoppee.onrender.com/api';

const MENU_ITEMS = [
  { label: 'Home', path: '/', type: 'link' },
  {
    label: 'Surveillance',
    type: 'dropdown',
    path: '/product',
    items: [
      { label: 'CCTV Camera', path: '/product?category=CCTV Camera' },
      { label: 'HD Camera', path: '/product?category=HD Camera' },
      { label: 'IP Camera', path: '/product?category=IP Camera' },
      { label: 'PTZ Camera', path: '/product?category=PTZ Camera' },
      { label: 'Wifi Camera', path: '/product?category=Wifi Camera' },
      { label: '4G Camera', path: '/product?category=4G Camera' },
      { label: 'Recorders', path: '/product?category=Recorders' },
      { label: 'DVR', path: '/product?category=DVR' },
      { label: 'NVR', path: '/product?category=NVR' },
    ],
  },
  { label: 'Products', path: '/product', type: 'link' },
  {
    label: 'Accessories',
    type: 'dropdown',
    path: '/product?category=Accessories',
    items: [
      { label: 'Cables', path: '/product?category=Cables' },
      { label: 'Networking', path: '/product?category=Networking' },
    ],
  },
  {
    label: 'Access Control',
    type: 'dropdown',
    path: '/product?category=Access Control',
    items: [
      { label: 'Biometric', path: '/product?category=Biometric' },
      { label: 'Video DOP', path: '/product?category=Video DOP' },
    ],
  },
  {
    label: 'Security Products',
    type: 'dropdown',
    path: '/product?category=Security Products',
    items: [
      { label: 'Boom Barrier', path: '/product?category=Boom Barrier' },
      { label: 'Fire Alarm System', path: '/product?category=Fire Alarm System' },
    ],
  },
  {
    label: 'Brands',
    type: 'dropdown',
    path: '/product',
    items: [
      { label: 'Secura', path: '/product?brand=Secura' },
      { label: 'Coloron', path: '/product?brand=Coloron' },
      { label: 'CP Plus', path: '/product?brand=CP Plus' },
    ],
  },
  { label: 'Offers', path: '/offers', type: 'link', highlight: true },
  { label: 'Contact', path: '/contact', type: 'link' },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [hoveredDesktopMenu, setHoveredDesktopMenu] = useState(null);
  const navigate = useNavigate();
  const { wishlistCount } = useContext(WishlistContext) || {};

  // Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const searchBoxRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const isLoggedIn = () => {
    const t = localStorage.getItem('token');
    return t && t !== 'undefined';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setCart([]);
    setWishlist([]);
    window.dispatchEvent(new Event('authChange'));
    setIsMenuOpen(false);
    document.body.style.overflow = 'auto';
    navigate('/login');
  };

  const fetchCartData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || token === 'undefined') return;

      const response = await axios.get(`${API_BASE}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCart(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching cart data:', error);
    }
  };

  const fetchWishlistData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || token === 'undefined') return;

      const response = await axios.get(`${API_BASE}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWishlist(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching wishlist data:', error);
    }
  };

  useEffect(() => {
    if (isLoggedIn()) {
      fetchCartData();
      fetchWishlistData();
    } else {
      setCart([]);
      setWishlist([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => {
      const next = !prev;
      document.body.style.overflow = next ? 'hidden' : 'auto';
      return next;
    });
    setActiveDropdown(null);
  };

  const closeMobileMenu = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
    document.body.style.overflow = 'auto';
  };

  const toggleDropdown = (dropdownName) => {
    setActiveDropdown((prev) => (prev === dropdownName ? null : dropdownName));
  };

  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const handleRemoveItem = async (productId) => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/cart/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCart((prev) => prev.filter((item) => item.product?._id !== productId));
    } catch (error) {
      console.error('Error removing item from cart:', error);
    }
  };

  const handleIncrement = async (index) => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const productId = cart[index].product._id;
      const updatedCart = [...cart];
      updatedCart[index] = { ...updatedCart[index], quantity: updatedCart[index].quantity + 1 };

      await axios.put(
        `${API_BASE}/cart/update/${productId}`,
        { quantity: updatedCart[index].quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCart(updatedCart);
    } catch (error) {
      console.error('Error updating item quantity:', error);
    }
  };

  const handleDecrement = async (index) => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const productId = cart[index].product._id;
      const updatedCart = [...cart];

      if (updatedCart[index].quantity > 1) {
        updatedCart[index] = { ...updatedCart[index], quantity: updatedCart[index].quantity - 1 };

        await axios.put(
          `${API_BASE}/cart/update/${productId}`,
          { quantity: updatedCart[index].quantity },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setCart(updatedCart);
      }
    } catch (error) {
      console.error('Error updating item quantity:', error);
    }
  };

  const calculateTotal = () =>
    cart.reduce((total, item) => total + (item?.product?.newPrice || 0) * (item?.quantity || 0), 0);

  const wishlistCountToShow = isLoggedIn()
    ? typeof wishlistCount === 'number'
      ? wishlistCount
      : Array.isArray(wishlist)
        ? wishlist.length
        : 0
    : 0;

  const cartCountToShow = isLoggedIn()
    ? cart.reduce((total, item) => total + (item?.quantity || 0), 0)
    : 0;

  // Search helpers
  const norm = (v) => (v ?? '').toString().toLowerCase().trim();

  const productMatches = (p, q) => {
    const fields = [
      p?.name,
      p?.brand,
      p?.category,
      p?.productType,
      p?.nightVision,
      p?.cameraType,
      p?.megaPixel,
      p?.audioChannel,
      p?.model,
    ];
    return fields.some((f) => norm(f).includes(q));
  };

  const runSearch = async (term) => {
    const q = norm(term);

    if (q.length < 2) {
      setSearchResults([]);
      setSearchOpen(!!q);
      return;
    }

    try {
      setSearchLoading(true);
      const { data } = await axios.get(`${API_BASE}/products`);
      const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      const filtered = list.filter((p) => productMatches(p, q)).slice(0, 10);

      setSearchResults(filtered);
      setSearchOpen(true);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
      setSearchOpen(true);
    } finally {
      setSearchLoading(false);
    }
  };

  const onSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    runSearch(val);
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/product?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
      closeMobileMenu();
    }
  };

  const handleSearchItemClick = (productId) => {
    setSearchOpen(false);
    setSearchTerm('');
    navigate(`/product/${productId}`);
    closeMobileMenu();
  };

  const handleViewAllResults = () => {
    if (searchTerm.trim()) {
      navigate(`/product?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
      closeMobileMenu();
    }
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target) && isMenuOpen) {
        closeMobileMenu();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.body.style.overflow = 'auto';
    };
  }, [isMenuOpen]);

  return (
    <div>
      <style>{`
        .cctv-navbar {
          background-color: #484848;
          position: sticky;
          top: 0;
          z-index: 1030;
          box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
        }
        .cctv-navbar-top {
          min-height: 140px;
          display: flex;
          align-items: center;
          padding: 12px 0;
        }
        .cctv-nav-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 40px;
          padding: 0 12px;
          border-radius: 10px;
          background-color: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #FFFFFF;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease, border-color 0.2s ease;
          position: relative;
        }
        .cctv-nav-pill:hover {
          background-color: rgba(255, 255, 255, 0.16);
          border-color: rgba(254, 210, 0, 0.55);
          color: #FFFFFF;
        }
        .cctv-navbar .tp-header-action-item .tp-header-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background-color: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #FFFFFF;
          font-size: 20px;
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }
        .cctv-navbar .tp-header-action-item .tp-header-action-btn:hover {
          background-color: rgba(255, 255, 255, 0.16);
          border-color: rgba(254, 210, 0, 0.55);
          color: #FED200;
        }
        .cctv-navbar .tp-header-action-badge {
          top: -6px !important;
          right: -6px !important;
          background-color: #FED200 !important;
          color: #1E293B !important;
          font-weight: 800 !important;
          font-size: 11px !important;
          min-width: 19px;
          height: 19px;
          line-height: 19px;
          border-radius: 999px;
          border: 2px solid #484848;
        }
        .cctv-navbar-bottom {
          background-color: #3D3D3D;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          min-height: 55px;
        }
        .cctv-menu-list {
          display: flex;
          align-items: center;
          justify-content: center;
          list-style: none;
          margin: 0;
          padding: 0;
          gap: 4px;
          flex-wrap: wrap;
        }
        .cctv-menu-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 11px 13px;
          color: #F1F5F9;
          font-size: 16.5px;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 2px solid transparent;
          transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
          white-space: nowrap;
        }
        .cctv-menu-link:hover {
          color: #FED200;
          border-bottom-color: #FED200;
          background-color: rgba(255, 255, 255, 0.04);
        }
        .cctv-menu-link.is-highlight {
          color: #FED200;
        }
        .cctv-dropdown-panel {
          position: absolute;
          top: 100%;
          left: 0;
          min-width: 210px;
          background-color: #FFFFFF;
          border-radius: 0 0 12px 12px;
          border: 1px solid #E2E8F0;
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
          padding: 8px;
          z-index: 1050;
          list-style: none;
          margin: 0;
        }
        .cctv-dropdown-item {
          display: block;
          padding: 8px 12px;
          border-radius: 8px;
          color: #334155;
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: background-color 0.15s ease, color 0.15s ease;
        }
        .cctv-dropdown-item:hover {
          background-color: #EFF6FF;
          color: #2874F0;
        }
      `}</style>

      <header className="cctv-navbar">
        {/* Top Main Row */}
        <div className="cctv-navbar-top">
          <div className="container">
            <div className="d-flex align-items-center justify-content-between gap-3">
              {/* Brand Logo */}
              <Link to="/" className="d-inline-flex align-items-center flex-shrink-0">
                <img
                  src={Logo}
                  alt="CCTV Shoppee"
                  style={{
                    height: '44px',
                    width: 'auto',
                    maxWidth: '210px',
                    objectFit: 'contain',
                  }}
                />
              </Link>

              {/* Center Search Bar (Desktop) */}
              <div
                className="d-none d-lg-block flex-grow-1"
                style={{ maxWidth: '520px', position: 'relative' }}
                ref={searchBoxRef}
              >
                <form onSubmit={onSearchSubmit}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.12)',
                      height: '42px',
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Search CCTV cameras, brands, night vision, DVR..."
                      value={searchTerm}
                      onChange={onSearchChange}
                      onFocus={() => searchTerm && setSearchOpen(true)}
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        padding: '0 14px',
                        fontSize: '13.5px',
                        color: '#0F172A',
                        backgroundColor: 'transparent',
                      }}
                    />
                    <button
                      type="submit"
                      aria-label="Search"
                      style={{
                        width: '50px',
                        height: '42px',
                        border: 'none',
                        backgroundColor: '#FED200',
                        color: '#1E293B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '19px',
                      }}
                    >
                      <i className="las la-search"></i>
                    </button>
                  </div>

                  {/* Live Search Results Dropdown */}
                  {searchOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        right: 0,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        boxShadow: '0 12px 30px rgba(15, 23, 42, 0.16)',
                        maxHeight: '380px',
                        overflowY: 'auto',
                        zIndex: 1100,
                      }}
                    >
                      {searchLoading ? (
                        <div style={{ padding: '14px 16px', color: '#64748B', fontSize: '13.5px' }}>
                          <i className="las la-spinner la-spin me-2"></i>
                          Searching products...
                        </div>
                      ) : searchTerm.trim().length < 2 ? (
                        <div style={{ padding: '14px 16px', color: '#64748B', fontSize: '13.5px' }}>
                          Type at least 2 characters to search.
                        </div>
                      ) : searchResults.length === 0 ? (
                        <div style={{ padding: '14px 16px', color: '#475569', fontSize: '13.5px' }}>
                          No products found for &quot;<strong>{searchTerm}</strong>&quot;.
                        </div>
                      ) : (
                        <>
                          {searchResults.map((p) => (
                            <button
                              key={p._id}
                              type="button"
                              onClick={() => handleSearchItemClick(p._id)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                width: '100%',
                                textAlign: 'left',
                                padding: '11px 15px',
                                border: 'none',
                                borderBottom: '1px solid #F1F5F9',
                                backgroundColor: '#FFFFFF',
                                cursor: 'pointer',
                                gap: '12px',
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    color: '#0F172A',
                                    fontSize: '13.5px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {p?.name || 'Unnamed Product'}
                                </div>
                                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                                  {p?.brand ? `${p.brand} • ` : ''}
                                  {p?.category || p?.productType || 'CCTV'}
                                </div>
                              </div>
                              <div style={{ whiteSpace: 'nowrap', fontWeight: 700, color: '#2874F0', fontSize: '13.5px' }}>
                                {typeof p?.newPrice === 'number' ? `₹${p.newPrice.toLocaleString('en-IN')}` : 'N/A'}
                              </div>
                            </button>
                          ))}
                          <div style={{ padding: '10px 14px', backgroundColor: '#F8FAFC' }}>
                            <button
                              type="button"
                              onClick={handleViewAllResults}
                              style={{
                                width: '100%',
                                padding: '8px 12px',
                                backgroundColor: '#2874F0',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 600,
                                fontSize: '13px',
                                cursor: 'pointer',
                              }}
                            >
                              View All Results ({searchResults.length})
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </form>
              </div>

              {/* Right Action Controls */}
              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                <Link
                  to={isLoggedIn() ? '/account' : '/login'}
                  className="cctv-nav-pill"
                  aria-label={isLoggedIn() ? 'My Account' : 'Login'}
                >
                  <i className="las la-user-circle" style={{ fontSize: '20px', color: '#FED200' }}></i>
                  <span className="d-none d-xl-inline">
                    {isLoggedIn() ? 'Account' : 'Login'}
                  </span>
                </Link>

                <div className="tp-header-action-item d-none d-lg-block">
                  <Link to="/wishlist" className="tp-header-action-btn" aria-label="Wishlist">
                    <i className="lar la-heart"></i>
                    <span className="tp-header-action-badge">{wishlistCountToShow}</span>
                  </Link>
                </div>

                <NotificationBell />

                <div className="tp-header-action-item">
                  <button
                    type="button"
                    className="tp-header-action-btn cartmini-open-btn"
                    onClick={toggleCart}
                    aria-label="Open Cart"
                  >
                    <i className="las la-shopping-cart"></i>
                    <span className="tp-header-action-badge">{cartCountToShow}</span>
                  </button>
                </div>

                <div className="tp-header-action-item d-lg-none">
                  <button
                    type="button"
                    className="tp-header-action-btn"
                    onClick={toggleMenu}
                    aria-label="Open Menu"
                  >
                    <i className="las la-bars"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Category & Navigation Bar */}
        <div className="cctv-navbar-bottom d-none d-lg-flex align-items-center">
          <div className="container">
            <nav aria-label="Main navigation">
              <ul className="cctv-menu-list">
                {MENU_ITEMS.map((item) => {
                  const isDropdown = item.type === 'dropdown';
                  const isOpen = hoveredDesktopMenu === item.label;

                  return (
                    <li
                      key={item.label}
                      style={{ position: 'relative' }}
                      onMouseEnter={() => isDropdown && setHoveredDesktopMenu(item.label)}
                      onMouseLeave={() => isDropdown && setHoveredDesktopMenu(null)}
                    >
                      <Link
                        to={item.path}
                        className={`cctv-menu-link ${item.highlight ? 'is-highlight' : ''}`}
                      >
                        {item.highlight && <i className="las la-tag" style={{ fontSize: '15px' }}></i>}
                        <span>{item.label}</span>
                        {isDropdown && (
                          <i className="las la-angle-down" style={{ fontSize: '12px', opacity: 0.85 }}></i>
                        )}
                      </Link>

                      {isDropdown && isOpen && (
                        <ul className="cctv-dropdown-panel">
                          {item.items.map((subItem) => (
                            <li key={subItem.label}>
                              <Link
                                to={subItem.path}
                                className="cctv-dropdown-item"
                                onClick={() => setHoveredDesktopMenu(null)}
                              >
                                {subItem.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(2px)',
            zIndex: 9998,
          }}
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Menu Sidebar */}
      <div
        ref={mobileMenuRef}
        style={{
          position: 'fixed',
          top: 0,
          right: isMenuOpen ? 0 : '-100%',
          width: '86%',
          maxWidth: '380px',
          height: '100%',
          backgroundColor: '#FFFFFF',
          zIndex: 9999,
          transition: 'right 0.3s ease-in-out',
          boxShadow: '-8px 0 24px rgba(15, 23, 42, 0.16)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Mobile Header (Brand #484848) */}
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: '#484848',
            color: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#FED200' }}>Menu</span>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              color: '#FFFFFF',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <i className="las la-times"></i>
          </button>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={onSearchSubmit} style={{ padding: '12px 16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
          <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
            <input
              type="text"
              placeholder="Search cameras, brands..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', padding: '8px 12px', fontSize: '13.5px' }}
            />
            <button
              type="submit"
              style={{
                border: 'none',
                backgroundColor: '#484848',
                color: '#FED200',
                padding: '0 14px',
                cursor: 'pointer',
                fontSize: '16px',
              }}
            >
              <i className="las la-search"></i>
            </button>
          </div>
        </form>

        {/* User Auth Bar */}
        <div
          style={{
            padding: '12px 18px',
            borderBottom: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {isLoggedIn() ? (
            <>
              <span style={{ fontWeight: 600, fontSize: '14px', color: '#0F172A' }}>Welcome back!</span>
              <div style={{ display: 'flex', gap: '14px' }}>
                <Link to="/account" onClick={closeMobileMenu} style={{ color: '#2874F0', fontWeight: 600, fontSize: '13.5px', textDecoration: 'none' }}>
                  My Account
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{ background: 'none', border: 'none', color: '#DC2626', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', padding: 0 }}
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeMobileMenu}
              style={{ color: '#2874F0', fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}
            >
              Login / Register →
            </Link>
          )}
        </div>

        {/* Mobile Menu Links */}
        <nav style={{ flex: 1, overflowY: 'auto' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {MENU_ITEMS.map((item) => (
              <li key={item.label} style={{ borderBottom: '1px solid #F1F5F9' }}>
                {item.type === 'link' ? (
                  <Link
                    to={item.path}
                    onClick={closeMobileMenu}
                    style={{
                      display: 'block',
                      padding: '13px 18px',
                      color: '#0F172A',
                      textDecoration: 'none',
                      fontSize: '14.5px',
                      fontWeight: 600,
                    }}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => toggleDropdown(item.label)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '13px 18px',
                        background: 'none',
                        border: 'none',
                        color: '#0F172A',
                        fontSize: '14.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span>{item.label}</span>
                      <i className={`las la-angle-${activeDropdown === item.label ? 'up' : 'down'}`}></i>
                    </button>

                    {activeDropdown === item.label && (
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0, backgroundColor: '#F8FAFC' }}>
                        {item.items.map((subItem) => (
                          <li key={subItem.label}>
                            <Link
                              to={subItem.path}
                              onClick={closeMobileMenu}
                              style={{
                                display: 'block',
                                padding: '10px 18px 10px 32px',
                                color: '#475569',
                                textDecoration: 'none',
                                fontSize: '13.5px',
                                borderTop: '1px solid #F1F5F9',
                              }}
                            >
                              {subItem.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile Quick Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#F8FAFC',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
          }}
        >
          <Link
            to="/wishlist"
            onClick={closeMobileMenu}
            style={{ color: '#0F172A', textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '12px', fontWeight: 600 }}
          >
            <i className="lar la-heart" style={{ fontSize: '20px', color: '#EF4444' }}></i>
            Wishlist ({wishlistCountToShow})
          </Link>
          <Link
            to="/cart"
            onClick={closeMobileMenu}
            style={{ color: '#0F172A', textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '12px', fontWeight: 600 }}
          >
            <i className="las la-shopping-cart" style={{ fontSize: '20px', color: '#2874F0' }}></i>
            Cart ({cartCountToShow})
          </Link>
        </div>
      </div>

      {/* Cart Dialog Component */}
      <CartDialog
        cart={cart}
        isCartOpen={isCartOpen}
        toggleCart={toggleCart}
        handleRemoveItem={handleRemoveItem}
        handleIncrement={handleIncrement}
        handleDecrement={handleDecrement}
        calculateTotal={calculateTotal}
      />
    </div>
  );
}

export default Navbar;
