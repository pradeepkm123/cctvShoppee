import React, { useEffect, useMemo, useState, useCallback } from 'react';
import './Orders.css';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import OrderFilter from '../Components/OrderFilter';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import {
  SwipeableList,
  SwipeableListItem,
  SwipeAction,
  TrailingActions,
} from 'react-swipeable-list';
import 'react-swipeable-list/dist/styles.css';
import { toast } from 'react-toastify';

const STATUS_KEY_TO_VALUE = {
  onTheWay: ['ontheway', 'onway', 'on_the_way', 'arriving', 'shipped', 'created', 'confirmed', 'allocated', 'packed', 'shipmentcreated', 'itemouttodelivery'],
  delivered: ['delivered', 'completed'],
  cancelled: ['cancelled', 'canceled'],
  returnRequested: ['returnrequested', 'return_requested', 'return requested', 'returnapproved', 'returncompleted'],
};

const normalizeStatus = (s = '') => s.toString().toLowerCase().replace(/\s+/g, '');

const getOrderStatusBadge = (status = '') => {
  const norm = normalizeStatus(status);
  if (norm.includes('delivered') || norm.includes('completed')) {
    return { bg: '#DCFCE7', color: '#15803D', dot: '#16A34A' };
  }
  if (norm.includes('cancelled') || norm.includes('canceled') || norm.includes('rejected')) {
    return { bg: '#FEE2E2', color: '#B91C1C', dot: '#DC2626' };
  }
  if (norm.includes('return')) {
    return { bg: '#FEF3C7', color: '#B45309', dot: '#D97706' };
  }
  if (norm.includes('confirmed') || norm.includes('shipped') || norm.includes('packed')) {
    return { bg: '#DBEAFE', color: '#1D4ED8', dot: '#2563EB' };
  }
  return { bg: '#EEF2FF', color: '#4338CA', dot: '#4F46E5' };
};

const getPaymentBadge = (paymentStatus = '') => {
  const p = String(paymentStatus || '').toLowerCase();
  if (p === 'paid') return { bg: '#DCFCE7', color: '#15803D', label: 'Paid' };
  if (p === 'refunded') return { bg: '#E0E7FF', color: '#4338CA', label: 'Refunded' };
  if (p === 'failed') return { bg: '#FEE2E2', color: '#B91C1C', label: 'Payment Failed' };
  if (p === 'cancelled') return { bg: '#F1F5F9', color: '#475569', label: 'Cancelled' };
  return { bg: '#FEF3C7', color: '#B45309', label: paymentStatus || 'Pending' };
};

function Order() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [quickTab, setQuickTab] = useState('all');
  const [categoriesById, setCategoriesById] = useState({});
  const [filters, setFilters] = useState({
    status: {
      onTheWay: false,
      delivered: false,
      cancelled: false,
      returnRequested: false,
    },
    time: {
      last30days: false,
      year2024: false,
      year2023: false,
      year2022: false,
      year2021: false,
      older: false,
    },
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const navigate = useNavigate();

  // Helper: Get newest timeline description
  const getStatusDescription = (order) => {
    if (order.timeline && order.timeline.length > 0) {
      const last = order.timeline[order.timeline.length - 1];
      return last.description || last.note || `Order status updated to ${order.status}`;
    }
    return 'Your order has been placed.';
  };

  // Helper: Check if order is within last 30 days
  const isWithinLast30Days = (isoDate) => {
    const orderDate = new Date(isoDate);
    const now = new Date();
    const diffMs = now.getTime() - orderDate.getTime();
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
    return diffMs >= 0 && diffMs <= THIRTY_DAYS_MS;
  };

  // Helper: Get year from ISO date
  const getYear = (isoDate) => new Date(isoDate).getFullYear();

  // Helper: Resolve category name
  const resolveCategoryName = useCallback(
    (product) => {
      const cat = product?.category ?? product?.categoryName;
      if (!cat) return '';
      if (typeof cat === 'string') {
        if (categoriesById[cat]) return categoriesById[cat];
        return cat;
      }
      if (typeof cat === 'object') {
        if (cat.name) return String(cat.name);
        if (cat._id && categoriesById[cat._id]) return categoriesById[cat._id];
      }
      return '';
    },
    [categoriesById]
  );

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem('token');
      if (!token || token === 'undefined') {
        console.warn('No token found. Redirecting to login.');
        navigate('/login');
        return;
      }
      try {
        setLoading(true);
        const response = await axios.get('https://cctvshoppee.onrender.com/api/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(Array.isArray(response.data) ? response.data : []);
        setFilteredOrders(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Error fetching orders:', err.response ? err.response.data : err.message);
        setError(err.response?.data?.message || 'Failed to fetch orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [navigate]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('https://cctvshoppee.onrender.com/api/categories');
        const map = {};
        (res.data || []).forEach((c) => {
          if (c && c._id) map[c._id] = c.name || c.title || 'Unknown';
        });
        setCategoriesById(map);
      } catch (e) {
        console.warn('Failed to fetch categories:', e?.response?.data || e.message);
      }
    };
    fetchCategories();
  }, []);

  // Toggle filters
  const toggleFilters = () => setShowFilters((s) => !s);

  // Reset all filters
  const resetAllFilters = () => {
    setFilters({
      status: {
        onTheWay: false,
        delivered: false,
        cancelled: false,
        returnRequested: false,
      },
      time: {
        last30days: false,
        year2024: false,
        year2023: false,
        year2022: false,
        year2021: false,
        older: false,
      },
    });
    setSearch('');
    setDebouncedSearch('');
  };

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { id, checked } = e.target;
    setFilters((prev) => {
      const next = { ...prev, status: { ...prev.status }, time: { ...prev.time } };
      if (id in next.status) next.status[id] = checked;
      else if (id in next.time) next.time[id] = checked;
      return next;
    });
  };

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 350);
    return () => clearTimeout(t);
  }, [search]);

  // Filter orders
  const visibleOrders = useMemo(() => {
    let result = [...orders];

    // Quick tab filter
    if (quickTab !== 'all') {
      result = result.filter((order) => {
        const norm = normalizeStatus(order.status);
        return STATUS_KEY_TO_VALUE[quickTab]?.some((needle) => norm.includes(needle));
      });
    }

    // Status filters
    const selectedStatusKeys = Object.entries(filters.status)
      .filter(([, checked]) => checked)
      .map(([key]) => key);
    if (selectedStatusKeys.length > 0) {
      result = result.filter((order) => {
        const norm = normalizeStatus(order.status);
        return selectedStatusKeys.some((key) =>
          STATUS_KEY_TO_VALUE[key]?.some((needle) => norm.includes(needle))
        );
      });
    }

    // Time filters
    const t = filters.time;
    if (t.last30days || t.year2024 || t.year2023 || t.year2022 || t.year2021 || t.older) {
      result = result.filter((order) => {
        const y = getYear(order.createdAt);
        const chosen = [];
        if (t.last30days) chosen.push(isWithinLast30Days(order.createdAt));
        if (t.year2024) chosen.push(y === 2024);
        if (t.year2023) chosen.push(y === 2023);
        if (t.year2022) chosen.push(y === 2022);
        if (t.year2021) chosen.push(y === 2021);
        if (t.older) chosen.push(y < 2021);
        return chosen.length === 0 || chosen.some(Boolean);
      });
    }

    // Search
    if (debouncedSearch) {
      result = result
        .map((order) => {
          const orderIdStr = (order._id || '').toString().toLowerCase();
          const statusStr = (order.status || '').toString().toLowerCase();
          const descriptionStr = getStatusDescription(order).toLowerCase();

          // Match at the order level (ID, Status, Description)
          const orderLevelMatch =
            orderIdStr.includes(debouncedSearch) ||
            statusStr.includes(debouncedSearch) ||
            descriptionStr.includes(debouncedSearch);

          // Match at the item level (Name, Brand, Category, Price)
          const matchedItems = (order.items || []).filter((it) => {
            const p = it.productId || {};
            const name = (p.name || '').toString().toLowerCase();
            const brand = (p.brand?.name || p.brand || '').toString().toLowerCase();
            const categoryName = resolveCategoryName(p).toLowerCase();

            return (
              name.includes(debouncedSearch) ||
              brand.includes(debouncedSearch) ||
              categoryName.includes(debouncedSearch)
            );
          });

          // If anything matches, show the whole order if it's an order-level match,
          // otherwise show only the items that matched.
          if (orderLevelMatch || matchedItems.length > 0) {
            return {
              ...order,
              items: orderLevelMatch ? order.items : matchedItems,
            };
          }
          return null;
        })
        .filter(Boolean);
    }

    return result;
  }, [orders, filters, debouncedSearch, quickTab, resolveCategoryName]);

  // Update filtered orders
  useEffect(() => {
    setFilteredOrders(visibleOrders);
    setCurrentPage(1);
  }, [visibleOrders]);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const currentItems = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handle order click
  const handleOrderClick = (orderId) => navigate(`/order_details/${orderId}`);

  // Helper: Resolve image URL
  const fileUrl = (img) => {
    if (!img) return '/no-image.png';
    const safe = String(img).replace(/\\/g, '/');
    return safe.startsWith('http') ? safe : `https://cctvshoppee.onrender.com/uploads/${safe.split('/').pop()}`;
  };

  // Handle Swipe Delete
  const handleDeleteOrder = async (orderId) => {
    try {
      if (!window.confirm("Are you sure you want to delete this order?")) return;

      const token = localStorage.getItem('token');
      await axios.delete(`https://cctvshoppee.onrender.com/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders((prev) => prev.filter(o => o._id !== orderId));
      setFilteredOrders((prev) => prev.filter(o => o._id !== orderId));
      toast.success('Order deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete order');
    }
  };

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '40px' }}>
        <div className="container" style={{ maxWidth: '1360px', paddingTop: '16px' }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#64748B',
              marginBottom: '14px',
            }}
          >
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
            <Link to="/account" style={{ color: '#64748B', textDecoration: 'none' }}>My Account</Link>
            <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>My Orders</span>
          </nav>

          {/* Mobile Filter Toggle */}
          <button className="filter-toggle mb-3" onClick={toggleFilters}>
            <i className="las la-filter me-1" /> Filters
          </button>

          <div className="main-container mb-3" style={{ gap: '20px', alignItems: 'flex-start', overflow: 'visible' }}>
            {/* Left Filter Sidebar (Fixed/Sticky while Right Side Scrolls) */}
            <div
              className="sidebar-area"
              style={{
                display: showFilters ? 'block' : undefined,
                position: 'sticky',
                top: '216px',
                alignSelf: 'flex-start',
                maxHeight: 'calc(100vh - 232px)',
                overflowY: 'auto',
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '18px',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div className="filter-header-row mb-3 d-flex justify-content-between align-items-center">
                <span className="fw-bold" style={{ color: '#0F172A', fontSize: '14px' }}>Filters</span>
                <button
                  className="btn btn-sm btn-link p-0 fw-bold"
                  style={{ color: '#2874F0', textDecoration: 'none', fontSize: '12px' }}
                  onClick={() => {
                    resetAllFilters();
                    setQuickTab('all');
                  }}
                >
                  CLEAR ALL
                </button>
              </div>
              <OrderFilter filters={filters} onFilterChange={handleFilterChange} />
            </div>

            {/* Right Orders Content */}
            <div className="content-area" style={{ flex: 1, minWidth: 0 }}>
              {/* Header + Search + Quick Tabs Card */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  padding: '18px 20px',
                  marginBottom: '16px',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>
                      My Orders
                    </h1>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        backgroundColor: '#EFF6FF',
                        color: '#2874F0',
                        borderRadius: '999px',
                        padding: '3px 10px',
                      }}
                    >
                      {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'}
                    </span>
                  </div>

                  {/* Quick Status Tabs */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'All Orders' },
                      { id: 'onTheWay', label: 'Active' },
                      { id: 'delivered', label: 'Delivered' },
                      { id: 'cancelled', label: 'Cancelled' },
                      { id: 'returnRequested', label: 'Returns' },
                    ].map((tab) => {
                      const active = quickTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setQuickTab(tab.id)}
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
                </div>

                {/* Search Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setDebouncedSearch(search.trim().toLowerCase());
                  }}
                  style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}
                >
                  <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                    <i
                      className="las la-search"
                      style={{
                        position: 'absolute',
                        left: '14px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#94A3B8',
                        fontSize: '18px',
                      }}
                    ></i>
                    <input
                      type="text"
                      placeholder="Search by Product, Brand, Category, Order ID or Status..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      style={{
                        width: '100%',
                        height: '42px',
                        padding: '0 14px 0 40px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '13.5px',
                        color: '#0F172A',
                        outline: 'none',
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      height: '42px',
                      padding: '0 20px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <i className="las la-search"></i>
                    Search Orders
                  </button>
                </form>
              </div>

              {/* Orders List */}
              <div>
                {loading ? (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      padding: '48px 20px',
                      textAlign: 'center',
                      color: '#64748B',
                    }}
                  >
                    Loading your orders...
                  </div>
                ) : error ? (
                  <div
                    style={{
                      backgroundColor: '#FEF2F2',
                      borderRadius: '12px',
                      border: '1px solid #FECACA',
                      padding: '20px',
                      color: '#B91C1C',
                    }}
                  >
                    Error: {error}
                  </div>
                ) : currentItems.length > 0 ? (
                  <SwipeableList>
                    {currentItems.flatMap((order) =>
                      (order.items || []).map((item, index) => {
                        const p = item.productId || {};
                        const catName = resolveCategoryName(p);
                        const brandName = p?.brand?.name || p?.brand || '';
                        const statusStyle = getOrderStatusBadge(order.status);
                        const payBadge = getPaymentBadge(order.paymentStatus);

                        const trailingActions = () => (
                          <TrailingActions>
                            <SwipeAction
                              destructive={true}
                              onClick={() => handleDeleteOrder(order._id)}
                            >
                              <div
                                style={{
                                  backgroundColor: '#EF4444',
                                  color: 'white',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  padding: '0 25px',
                                  cursor: 'pointer',
                                  height: '100%',
                                  borderRadius: '12px',
                                  marginLeft: '10px',
                                }}
                              >
                                <i className="las la-trash-alt" style={{ fontSize: '26px', marginBottom: '4px' }}></i>
                                <span style={{ fontSize: '12.5px', fontWeight: 600 }}>Delete</span>
                              </div>
                            </SwipeAction>
                          </TrailingActions>
                        );

                        return (
                          <SwipeableListItem
                            key={`${order._id}-${index}`}
                            trailingActions={trailingActions()}
                          >
                            <div
                              onClick={() => handleOrderClick(order._id)}
                              style={{
                                width: '100%',
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                borderRadius: '12px',
                                marginBottom: '12px',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                                transition: 'box-shadow 0.18s ease, border-color 0.18s ease',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.boxShadow = '0 8px 20px rgba(15, 23, 42, 0.08)';
                                e.currentTarget.style.borderColor = '#BFDBFE';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.boxShadow = '0 2px 6px rgba(15, 23, 42, 0.04)';
                                e.currentTarget.style.borderColor = '#E2E8F0';
                              }}
                            >
                              {/* Card Top Meta Bar */}
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexWrap: 'wrap',
                                  gap: '8px',
                                  padding: '10px 18px',
                                  backgroundColor: '#F8FAFC',
                                  borderBottom: '1px solid #F1F5F9',
                                  fontSize: '12px',
                                  color: '#64748B',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                  <span style={{ fontWeight: 700, color: '#0F172A' }}>
                                    Order #{String(order._id || '').slice(-8).toUpperCase()}
                                  </span>
                                  <span>
                                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span
                                    style={{
                                      backgroundColor: payBadge.bg,
                                      color: payBadge.color,
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      padding: '2px 9px',
                                      borderRadius: '999px',
                                    }}
                                  >
                                    {payBadge.label}
                                  </span>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '5px',
                                      backgroundColor: statusStyle.bg,
                                      color: statusStyle.color,
                                      fontSize: '11.5px',
                                      fontWeight: 700,
                                      padding: '3px 10px',
                                      borderRadius: '999px',
                                    }}
                                  >
                                    <span
                                      style={{
                                        width: '6px',
                                        height: '6px',
                                        borderRadius: '50%',
                                        backgroundColor: statusStyle.dot,
                                      }}
                                    />
                                    {order.status}
                                  </span>
                                </div>
                              </div>

                              {/* Card Main Body */}
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '16px',
                                  padding: '16px 18px',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '240px' }}>
                                  <div
                                    style={{
                                      width: '76px',
                                      height: '76px',
                                      borderRadius: '10px',
                                      backgroundColor: '#F8FAFC',
                                      border: '1px solid #F1F5F9',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      padding: '6px',
                                      flexShrink: 0,
                                    }}
                                  >
                                    <img
                                      src={fileUrl(p?.image)}
                                      alt={p?.name || 'Product'}
                                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                      onError={(e) => (e.currentTarget.src = '/no-image.png')}
                                    />
                                  </div>
                                  <div style={{ minWidth: 0 }}>
                                    <div
                                      style={{
                                        fontSize: '14.5px',
                                        fontWeight: 600,
                                        color: '#0F172A',
                                        marginBottom: '4px',
                                        lineHeight: 1.35,
                                      }}
                                    >
                                      {p?.name || 'Unknown Product'}
                                    </div>
                                    <div style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '4px' }}>
                                      {brandName && <span style={{ marginRight: 10 }}>Brand: <strong style={{ color: '#334155' }}>{brandName}</strong></span>}
                                      {catName && <span style={{ marginRight: 10 }}>Category: <strong style={{ color: '#334155' }}>{catName}</strong></span>}
                                      <span>Qty: <strong style={{ color: '#334155' }}>{item.quantity || 1}</strong></span>
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#64748B' }}>
                                      {getStatusDescription(order)}
                                    </div>
                                  </div>
                                </div>

                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '20px',
                                    marginLeft: 'auto',
                                  }}
                                >
                                  <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A' }}>
                                      ₹{Number(item.price || 0).toLocaleString('en-IN')}
                                    </div>
                                    {order.paymentMethod && (
                                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                                        via {order.paymentMethod}
                                      </div>
                                    )}
                                  </div>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      color: '#2874F0',
                                      fontSize: '13px',
                                      fontWeight: 600,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    View Details <i className="las la-angle-right"></i>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </SwipeableListItem>
                        );
                      })
                    )}
                  </SwipeableList>
                ) : (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      padding: '48px 20px',
                      textAlign: 'center',
                    }}
                  >
                    <i className="las la-box-open" style={{ fontSize: '44px', color: '#94A3B8', marginBottom: '10px' }}></i>
                    <h5 style={{ color: '#0F172A', fontWeight: 700, marginBottom: '6px' }}>No orders found</h5>
                    <p style={{ color: '#64748B', fontSize: '13.5px', marginBottom: '16px' }}>
                      Try adjusting your search or filter criteria, or explore our CCTV cameras.
                    </p>
                    <Link
                      to="/product"
                      style={{
                        display: 'inline-block',
                        backgroundColor: '#2874F0',
                        color: '#FFFFFF',
                        padding: '9px 20px',
                        borderRadius: '8px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      Shop Cameras
                    </Link>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-container mt-3">
                  <nav aria-label="Page navigation">
                    <ul className="pagination justify-content-end" style={{ gap: '4px' }}>
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          style={{ borderRadius: '8px' }}
                          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <li
                          key={i + 1}
                          className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}
                        >
                          <button
                            className="page-link"
                            style={{
                              borderRadius: '8px',
                              backgroundColor: currentPage === i + 1 ? '#2874F0' : '#FFFFFF',
                              borderColor: currentPage === i + 1 ? '#2874F0' : '#E2E8F0',
                              color: currentPage === i + 1 ? '#FFFFFF' : '#334155',
                            }}
                            onClick={() => setCurrentPage(i + 1)}
                          >
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          style={{ borderRadius: '8px' }}
                          onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                          disabled={currentPage === totalPages}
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
      </main>
      <Footer />
    </div>
  );
}

export default Order;


