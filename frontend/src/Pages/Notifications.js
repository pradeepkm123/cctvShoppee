import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import { useNotifications } from '../context/NotificationContext';

const TYPE_STYLES = {
  order: { label: 'Order', bg: '#DBEAFE', color: '#1D4ED8' },
  payment: { label: 'Payment', bg: '#DCFCE7', color: '#15803D' },
  offer: { label: 'Offer', bg: '#FEF3C7', color: '#B45309' },
  delivery: { label: 'Delivery', bg: '#E0E7FF', color: '#4338CA' },
  reward: { label: 'Reward', bg: '#FCE7F3', color: '#BE185D' },
  general: { label: 'Update', bg: '#F3F4F6', color: '#374151' },
};

const Notifications = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification } =
    useNotifications();
  const [filter, setFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const displayedNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const confirmDeleteNotification = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteNotification(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const openNotification = (item) => {
    if (!item.isRead) {
      markAsRead(item._id);
    }
    const targetUrl = item.redirectUrl || item.link;
    if (targetUrl) {
      if (targetUrl.startsWith('http')) {
        window.location.href = targetUrl;
      } else {
        navigate(targetUrl);
      }
    }
  };

  return (
    <div>
      <Navbar />
      <main style={{ backgroundColor: '#F5F7FA', minHeight: '70vh', padding: '40px 15px' }}>
        <div style={{ maxWidth: '850px', margin: '0 auto' }}>
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                borderBottom: '1px solid #E5E7EB',
                paddingBottom: '16px',
                marginBottom: '20px',
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#111827' }}>
                  Notifications
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#6B7280' }}>
                  {unreadCount > 0
                    ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                    : 'You are all caught up!'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('unread')}
                  className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-outline-secondary'}`}
                >
                  Unread ({unreadCount})
                </button>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="btn btn-sm btn-outline-primary"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
            </div>

            {loading && notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 20px', color: '#6B7280' }}>
                Loading notifications...
              </div>
            ) : displayedNotifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6B7280' }}>
                <i
                  className="las la-bell-slash"
                  style={{ fontSize: '48px', color: '#9CA3AF', marginBottom: '12px', display: 'block' }}
                ></i>
                <h4 style={{ color: '#374151', fontWeight: 600 }}>No Notifications</h4>
                <p style={{ margin: 0 }}>You are all caught up!</p>
              </div>
            ) : (
              displayedNotifications.map((item) => {
                const badge =
                  TYPE_STYLES[String(item.type || 'general').toLowerCase()] || TYPE_STYLES.general;

                return (
                  <div
                    key={item._id}
                    onClick={() => openNotification(item)}
                    style={{
                      padding: '18px',
                      marginBottom: '12px',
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
                        alignItems: 'flex-start',
                        gap: '10px',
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
                        <strong style={{ fontSize: '15px', color: '#111827' }}>{item.title}</strong>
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
                          fontSize: '18px',
                          lineHeight: 1,
                        }}
                      >
                        <i className="las la-trash-alt"></i>
                      </button>
                    </div>

                    <p style={{ margin: '8px 0 6px', color: '#374151', fontSize: '14px' }}>
                      {item.message}
                    </p>
                    <small style={{ color: '#9CA3AF' }}>
                      {new Date(item.createdAt).toLocaleString()}
                    </small>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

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
