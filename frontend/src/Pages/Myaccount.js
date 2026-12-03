import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { WishlistContext } from '../Components/WishlistContext';
import { useNotifications } from '../context/NotificationContext';

const API_BASE = 'https://cctvshoppee.onrender.com/api';

function MyAccount() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState({
    orders: 0,
    superCoins: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 👉 Consume global wishlist count & real-time notifications from context
  const { wishlistCount, updateWishlistCount } = useContext(WishlistContext);
  const { unreadCount = 0, refreshNotifications } = useNotifications() || {};

  // --- helpers
  const safeLen = (maybeArr) => (Array.isArray(maybeArr) ? maybeArr.length : 0);

  const fetchUserData = async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'undefined') {
      navigate('/login');
      return null;
    }

    try {
      const response = await axios.get(`${API_BASE}/users/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data && response.data.success) {
        return response.data.data; // user object
      } else {
        console.error('No user data received or request failed:', response.data);
        setError('Failed to load user data. Please try again later.');
        navigate('/login');
        return null;
      }
    } catch (error) {
      console.error('Error fetching user data:', error.response ? error.response.data : error.message);
      setError('An error occurred while fetching user data. Please try again later.');
      navigate('/login');
      return null;
    }
  };

  const fetchOrdersCount = async () => {
    const token = localStorage.getItem('token');
    if (!token) return 0;

    // Try primary endpoint
    try {
      const res = await axios.get(`${API_BASE}/orders/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (Array.isArray(res.data)) return res.data.length;
      if (res.data?.data && Array.isArray(res.data.data)) return res.data.data.length;
      if (typeof res.data?.count === 'number') return res.data.count;
    } catch (_) { }

    // Fallback endpoint
    try {
      const res = await axios.get(`${API_BASE}/orders?me=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (Array.isArray(res.data)) return res.data.length;
      if (res.data?.data && Array.isArray(res.data.data)) return res.data.data.length;
      if (typeof res.data?.count === 'number') return res.data.count;
    } catch (_) { }

    return 0;
  };

  // 👉 Hydrate wishlist count if context was not yet set (page refresh, deep link, etc.)
  const hydrateWishlistCount = async (freshUser) => {
    // 1) localStorage quick win
    try {
      const ls = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (Array.isArray(ls) && ls.length >= 0) {
        updateWishlistCount(ls.length);
        // We still continue to API to be fully accurate.
      }
    } catch (_) { }

    // 2) API (use the SAME shape as your Wishlist page: /wishlist/:userId)
    const token = localStorage.getItem('token');
    if (!token || !freshUser?._id) return;

    try {
      const res = await axios.get(`${API_BASE}/wishlist/${freshUser._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Handle common shapes
      let count = 0;
      const d = res?.data;

      if (Array.isArray(d)) count = d.length;
      else if (Array.isArray(d?.data)) count = d.data.length;
      else if (Array.isArray(d?.items)) count = d.items.length;
      else if (Array.isArray(d?.wishlist)) count = d.wishlist.length;
      else if (typeof d?.count === 'number') count = d.count;

      updateWishlistCount(count);
    } catch (e) {
      // silent fallback — context/localStorage value remains
    }
  };

  const hydrateCounts = async (freshUser) => {
    // Fetch orders count; wishlist comes from context hydration
    const ordersCount = await fetchOrdersCount();

    setCounts({
      orders: ordersCount ?? 0,
      superCoins: Number(freshUser?.superCoins) || 0,
    });

    // If context is empty or zero but you expect items, hydrate from LS/API:
    if (wishlistCount === 0) {
      await hydrateWishlistCount(freshUser);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      const u = await fetchUserData();
      if (u) {
        setUser(u);
        await hydrateCounts(u);
        if (refreshNotifications) refreshNotifications();
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    window.dispatchEvent(new Event('authChange'));
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <main style={{ textAlign: 'center', padding: '100px' }}>
          <h2>Loading your account...</h2>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <main style={{ textAlign: 'center', padding: '100px' }}>
          <h2>{error}</h2>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  const displayName = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  const quickCards = [
    {
      title: 'My Orders',
      subtitle: 'Track, cancel or return orders',
      count: counts.orders,
      icon: 'las la-box',
      bg: '#EFF6FF',
      color: '#2563EB',
      path: '/orders',
    },
    {
      title: 'Wishlist',
      subtitle: 'Saved cameras & accessories',
      count: Number(wishlistCount) || 0,
      icon: 'las la-heart',
      bg: '#FEF2F2',
      color: '#DC2626',
      path: '/wishlist',
    },
    {
      title: 'Super Coins',
      subtitle: 'Redeem rewards on orders',
      count: counts.superCoins,
      icon: 'las la-gift',
      bg: '#FFFBEB',
      color: '#D97706',
      path: '/supercoinzone',
    },
    {
      title: 'Notifications',
      subtitle: 'Order & offer alerts',
      count: unreadCount,
      icon: 'las la-bell',
      bg: '#F0FDF4',
      color: '#16A34A',
      path: '/notifications',
    },
  ];

  const shortcutLinks = [
    { label: 'Account Details', desc: 'Edit name, email & password', icon: 'las la-user-cog', path: '/account-details' },
    { label: 'Shopping Cart', desc: 'View items ready to checkout', icon: 'las la-shopping-cart', path: '/cart' },
    { label: 'My Offers', desc: 'Coupons & special discounts', icon: 'las la-tags', path: '/offers' },
    { label: 'Help & Support', desc: 'Contact CCTV Shoppee support', icon: 'las la-headset', path: '/contact' },
  ];

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '48px' }}>
        <div className="container" style={{ maxWidth: '1240px', paddingTop: '20px' }}>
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
            <span style={{ color: '#0F172A', fontWeight: 600 }}>My Account</span>
          </nav>

          {/* Profile Hero Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '24px 28px',
              marginBottom: '20px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2874F0 0%, #1D4ED8 100%)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  fontWeight: 800,
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(40, 116, 240, 0.25)',
                }}
              >
                {initials || 'U'}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#0F172A' }}>
                    Welcome, {displayName}!
                  </h1>
                  <span
                    onClick={() => handleNavigation('/notifications')}
                    style={{
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                      backgroundColor: unreadCount > 0 ? '#EFF6FF' : '#F8FAFC',
                      color: unreadCount > 0 ? '#2874F0' : '#64748B',
                      border: `1px solid ${unreadCount > 0 ? '#BFDBFE' : '#E2E8F0'}`,
                      borderRadius: '999px',
                      padding: '3px 11px',
                    }}
                  >
                    {String(unreadCount).padStart(2, '0')} unread notification{unreadCount === 1 ? '' : 's'}
                  </span>
                </div>
                <div style={{ fontSize: '13.5px', color: '#64748B', marginTop: '5px', display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                  {user.email && (
                    <span>
                      <i className="las la-envelope me-1"></i>
                      {user.email}
                    </span>
                  )}
                  {(user.mobileNo || user.phone) && (
                    <span>
                      <i className="las la-phone me-1"></i>
                      {user.mobileNo || user.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => handleNavigation('/account-details')}
                style={{
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <i className="las la-edit"></i>
                Edit Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  border: '1px solid #FECACA',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <i className="las la-sign-out-alt"></i>
                Logout
              </button>
            </div>
          </div>

          {/* 4 Main Stat / Navigation Cards */}
          <div className="row g-3 mb-4">
            {quickCards.map((card) => (
              <div className="col-lg-3 col-md-6 col-sm-6" key={card.title}>
                <div
                  onClick={() => handleNavigation(card.path)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '20px',
                    height: '100%',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 10px 22px rgba(15, 23, 42, 0.08)';
                    e.currentTarget.style.borderColor = '#BFDBFE';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 6px rgba(15, 23, 42, 0.04)';
                    e.currentTarget.style.borderColor = '#E2E8F0';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        backgroundColor: card.bg,
                        color: card.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '26px',
                      }}
                    >
                      <i className={card.icon}></i>
                    </div>
                    <span
                      style={{
                        fontSize: '24px',
                        fontWeight: 800,
                        color: '#0F172A',
                        lineHeight: 1,
                      }}
                    >
                      {card.count}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', marginBottom: '3px' }}>
                      {card.title}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#64748B', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{card.subtitle}</span>
                      <i className="las la-arrow-right" style={{ color: '#2874F0', fontSize: '15px' }}></i>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Account Shortcuts */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '14px',
              padding: '20px 24px',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
            }}
          >
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', marginBottom: '16px' }}>
              Quick Account Shortcuts
            </h2>
            <div className="row g-3">
              {shortcutLinks.map((item) => (
                <div className="col-lg-3 col-md-6" key={item.label}>
                  <div
                    onClick={() => handleNavigation(item.path)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px',
                      borderRadius: '10px',
                      border: '1px solid #F1F5F9',
                      backgroundColor: '#F8FAFC',
                      cursor: 'pointer',
                      transition: 'background-color 0.16s ease, border-color 0.16s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#EFF6FF';
                      e.currentTarget.style.borderColor = '#BFDBFE';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F8FAFC';
                      e.currentTarget.style.borderColor = '#F1F5F9';
                    }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        color: '#2874F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '19px',
                        flexShrink: 0,
                      }}
                    >
                      <i className={item.icon}></i>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>{item.label}</div>
                      <div style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default MyAccount;
