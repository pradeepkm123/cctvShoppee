import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { useNotifications } from '../context/NotificationContext';

const API_URL = process.env.REACT_APP_API_URL || 'https://cctvshoppee.onrender.com';
const ITEMS_PER_PAGE = 10;

const TYPE_STYLES = {
  order: { label: 'Order', bg: '#DBEAFE', color: '#1D4ED8' },
  payment: { label: 'Payment', bg: '#DCFCE7', color: '#15803D' },
  offer: { label: 'Offer', bg: '#FEF3C7', color: '#B45309' },
  delivery: { label: 'Delivery', bg: '#E0E7FF', color: '#4338CA' },
  reward: { label: 'Reward', bg: '#FCE7F3', color: '#BE185D' },
  general: { label: 'Update', bg: '#F3F4F6', color: '#374151' },
};

const Notifications = () => {
  const {
    notifications: contextNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageItems, setPageItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [allCount, setAllCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageLoading, setPageLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const navigate = useNavigate();

  const fetchPagedNotifications = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'undefined') {
      setPageItems([]);
      setTotalItems(0);
      setAllCount(0);
      setTotalPages(1);
      setPageLoading(false);
      return;
    }

    try {
      setPageLoading(true);
      const response = await axios.get(`${API_URL}/api/notifications`, {
        params: {
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          unreadOnly: filter === 'unread',
        },
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = response.data;

      if (Array.isArray(data)) {
        // Fallback when backend returns an unpaginated array
        const filtered = filter === 'unread' ? data.filter((n) => !n.isRead) : data;
        const computedPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
        const safePage = Math.min(currentPage, computedPages);
        const start = (safePage - 1) * ITEMS_PER_PAGE;

        setAllCount(data.length);
        setTotalItems(filtered.length);
        setTotalPages(computedPages);
        setPageItems(filtered.slice(start, start + ITEMS_PER_PAGE));
      } else {
        const list = data?.notifications || [];
        const total = data?.total ?? list.length;
        const computedPages = data?.totalPages || Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));

        setAllCount(data?.allCount ?? total);
        setTotalItems(total);
        setTotalPages(computedPages);
        setPageItems(list);
      }
    } catch (error) {
      console.error('Error loading paginated notifications:', error);
      // Fallback to context list
      const filtered =
        filter === 'unread'
          ? contextNotifications.filter((n) => !n.isRead)
          : contextNotifications;
      const computedPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
      const start = (currentPage - 1) * ITEMS_PER_PAGE;

      setAllCount(contextNotifications.length);
      setTotalItems(filtered.length);
      setTotalPages(computedPages);
      setPageItems(filtered.slice(start, start + ITEMS_PER_PAGE));
    } finally {
      setPageLoading(false);
    }
  }, [currentPage, filter, contextNotifications]);

  useEffect(() => {
    fetchPagedNotifications();
  }, [fetchPagedNotifications]);

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNum) => {
    if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;
    setCurrentPage(pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    fetchPagedNotifications();
  };

  const confirmDeleteNotification = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteNotification(deleteTarget._id);
      setDeleteTarget(null);
      if (pageItems.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        fetchPagedNotifications();
      }
    } finally {
      setDeleting(false);
    }
  };

  const openNotification = async (item) => {
    setSelectedNotification({ ...item, isRead: true });
    if (!item.isRead) {
      await markAsRead(item._id);
      setPageItems((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
      );
    }
  };

  const navigateToTarget = (item) => {
    const targetUrl = item?.redirectUrl || item?.link;
    if (!targetUrl) return;
    setSelectedNotification(null);
    if (targetUrl.startsWith('http')) {
      window.location.href = targetUrl;
    } else {
      navigate(targetUrl);
    }
  };

  const extractCouponCode = (item) => {
    const text = `${item?.title || ''} ${item?.message || ''}`;
    const match = text.match(/(?:use\s+code|coupon(?:\s+unlocked)?[:\s]+)\s*([A-Z0-9_-]{4,24})/i);
    return match ? match[1].toUpperCase() : '';
  };

  const handleCopyCoupon = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(''), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  // Build visible page numbers with ellipsis for larger lists
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (currentPage > 3) pages.push('...');

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);

    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  const startEntry = totalItems === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endEntry = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  return (
    <div>
      <Navbar />
      <main style={{ backgroundColor: '#F5F7FA', minHeight: 'calc(100vh - 200px)', padding: '20px 15px' }}>
        <div style={{ maxWidth: '920px', margin: '0 auto' }}>
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '18px 22px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                borderBottom: '1px solid #E5E7EB',
                paddingBottom: '12px',
                marginBottom: '14px',
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: '21px', fontWeight: 700, color: '#111827' }}>
                  Notifications
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#6B7280' }}>
                  {unreadCount > 0
                    ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                    : 'You are all caught up!'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleFilterChange('all')}
                  className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`}
                >
                  All ({allCount || contextNotifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleFilterChange('unread')}
                  className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-outline-secondary'}`}
                >
                  Unread ({unreadCount})
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAll}
                    className="btn btn-sm btn-outline-primary"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
            </div>

            {pageLoading ? (
              <div style={{ textAlign: 'center', padding: '50px 20px', color: '#6B7280' }}>
                Loading notifications...
              </div>
            ) : pageItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6B7280' }}>
                <i
                  className="las la-bell-slash"
                  style={{ fontSize: '48px', color: '#9CA3AF', marginBottom: '12px', display: 'block' }}
                ></i>
                <h4 style={{ color: '#374151', fontWeight: 600 }}>No Notifications</h4>
                <p style={{ margin: 0 }}>You are all caught up!</p>
              </div>
            ) : (
              <>
                {pageItems.map((item) => {
                  const badge =
                    TYPE_STYLES[String(item.type || 'general').toLowerCase()] || TYPE_STYLES.general;

                  return (
                    <div
                      key={item._id}
                      onClick={() => openNotification(item)}
                      style={{
                        padding: '12px 16px',
                        marginBottom: '8px',
                        borderRadius: '10px',
                        border: item.isRead ? '1px solid #E5E7EB' : '1px solid #93C5FD',
                        background: item.isRead ? '#FFFFFF' : '#EFF6FF',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '12px',
                              backgroundColor: badge.bg,
                              color: badge.color,
                            }}
                          >
                            {badge.label}
                          </span>
                          <strong style={{ fontSize: '14px', color: '#111827' }}>{item.title}</strong>
                          {!item.isRead && (
                            <span
                              style={{
                                color: '#1677FF',
                                fontSize: '12px',
                                fontWeight: 700,
                              }}
                            >
                              • New
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <small style={{ color: '#9CA3AF', fontSize: '12px' }}>
                            {new Date(item.createdAt).toLocaleString()}
                          </small>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openNotification(item);
                            }}
                            title="View message"
                            aria-label="View message"
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#2563EB',
                              cursor: 'pointer',
                              fontSize: '18px',
                              lineHeight: 1,
                              padding: 0,
                            }}
                          >
                            <i className="las la-eye"></i>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(item);
                            }}
                            title="Delete notification"
                            aria-label="Delete notification"
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#9CA3AF',
                              cursor: 'pointer',
                              fontSize: '17px',
                              lineHeight: 1,
                              padding: 0,
                            }}
                          >
                            <i className="las la-trash-alt"></i>
                          </button>
                        </div>
                      </div>

                      <p style={{ margin: '5px 0 0', color: '#374151', fontSize: '13.5px', lineHeight: 1.4 }}>
                        {item.message}
                      </p>
                    </div>
                  );
                })}

                {/* Pagination Bar */}
                {totalItems > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                      marginTop: '14px',
                      paddingTop: '14px',
                      borderTop: '1px solid #E5E7EB',
                    }}
                  >
                    <span style={{ fontSize: '13px', color: '#6B7280' }}>
                      Showing <strong>{startEntry}</strong>–<strong>{endEntry}</strong> of{' '}
                      <strong>{totalItems}</strong> notifications
                    </span>

                    {totalPages > 1 && (
                      <nav aria-label="Notifications pagination">
                        <ul className="pagination pagination-sm mb-0" style={{ gap: '4px' }}>
                          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button
                              type="button"
                              className="page-link"
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 1}
                              style={{ borderRadius: '6px' }}
                            >
                              Previous
                            </button>
                          </li>

                          {getPageNumbers().map((pg, idx) =>
                            pg === '...' ? (
                              <li key={`ellipsis-${idx}`} className="page-item disabled">
                                <span className="page-link" style={{ border: 'none', background: 'transparent' }}>
                                  ...
                                </span>
                              </li>
                            ) : (
                              <li key={pg} className={`page-item ${pg === currentPage ? 'active' : ''}`}>
                                <button
                                  type="button"
                                  className="page-link"
                                  onClick={() => handlePageChange(pg)}
                                  style={{
                                    borderRadius: '6px',
                                    backgroundColor: pg === currentPage ? '#2874F0' : undefined,
                                    borderColor: pg === currentPage ? '#2874F0' : undefined,
                                    color: pg === currentPage ? '#fff' : undefined,
                                  }}
                                >
                                  {pg}
                                </button>
                              </li>
                            )
                          )}

                          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button
                              type="button"
                              className="page-link"
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages}
                              style={{ borderRadius: '6px' }}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Notification Detail Modal */}
      {selectedNotification && (() => {
        const badge =
          TYPE_STYLES[String(selectedNotification.type || 'general').toLowerCase()] ||
          TYPE_STYLES.general;
        const couponCode = extractCouponCode(selectedNotification);
        const targetUrl = selectedNotification.redirectUrl || selectedNotification.link;

        return (
          <div
            onClick={() => setSelectedNotification(null)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(17, 24, 39, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9998,
              padding: '16px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                maxWidth: '520px',
                width: '100%',
                padding: '24px',
                boxShadow: '0 20px 30px -10px rgba(0,0,0,0.2)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: '14px',
                      backgroundColor: badge.bg,
                      color: badge.color,
                    }}
                  >
                    {badge.label}
                  </span>
                  <small style={{ color: '#6B7280', fontSize: '12.5px' }}>
                    {new Date(selectedNotification.createdAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedNotification(null)}
                  aria-label="Close"
                  style={{
                    border: 'none',
                    background: '#F3F4F6',
                    color: '#374151',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '16px',
                  }}
                >
                  <i className="las la-times"></i>
                </button>
              </div>

              <h4 style={{ margin: '0 0 10px', fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                {selectedNotification.title}
              </h4>

              {selectedNotification.image && (
                <div style={{ marginBottom: '12px' }}>
                  <img
                    src={selectedNotification.image}
                    alt={selectedNotification.title}
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid #E5E7EB',
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '14px',
                  fontSize: '14px',
                  color: '#334155',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line',
                  marginBottom: '16px',
                }}
              >
                {selectedNotification.message}
              </div>

              {couponCode && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#FFF7ED',
                    border: '1px dashed #FB923C',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    marginBottom: '16px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#C2410C', textTransform: 'uppercase' }}>
                      Coupon Code
                    </div>
                    <strong style={{ fontSize: '15px', color: '#111827', letterSpacing: '0.6px' }}>
                      {couponCode}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(couponCode)}
                    className={`btn btn-sm ${copiedCode === couponCode ? 'btn-success' : 'btn-primary'}`}
                    style={{ fontWeight: 700 }}
                  >
                    {copiedCode === couponCode ? 'Copied!' : 'Copy Code'}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => {
                    const target = selectedNotification;
                    setSelectedNotification(null);
                    setDeleteTarget(target);
                  }}
                >
                  <i className="las la-trash-alt me-1"></i>
                  Delete
                </button>

                <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm px-3"
                    onClick={() => setSelectedNotification(null)}
                  >
                    Close
                  </button>
                  {targetUrl && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-3"
                      onClick={() => navigateToTarget(selectedNotification)}
                    >
                      {String(selectedNotification.type || '').toLowerCase() === 'offer'
                        ? 'View Offer'
                        : String(selectedNotification.type || '').toLowerCase() === 'order'
                        ? 'View Order'
                        : 'Open Details'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => !deleting && setDeleteTarget(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(17, 24, 39, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              maxWidth: '420px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                }}
              >
                <i className="las la-trash-alt"></i>
              </div>
              <h5 style={{ margin: 0, fontWeight: 700, color: '#111827' }}>
                Delete Notification?
              </h5>
            </div>

            <p style={{ color: '#4B5563', fontSize: '14px', marginBottom: '8px' }}>
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>?
            </p>
            <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '20px' }}>
              This action cannot be undone.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm px-3"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm px-3"
                onClick={confirmDeleteNotification}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Notifications;
