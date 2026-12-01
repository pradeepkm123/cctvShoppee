import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (n) => {
    if (!n.isRead) {
      markAsRead(n._id);
    }
    const targetUrl = n.redirectUrl || n.link;
    if (targetUrl) {
      if (targetUrl.startsWith('http')) {
        window.location.href = targetUrl;
      } else {
        navigate(targetUrl);
      }
    }
    setShowDropdown(false);
  };

  return (
    <div className="tp-header-action-item" style={{ position: 'relative' }} ref={containerRef}>
      <button
        type="button"
        className="tp-header-action-btn"
        onClick={() => setShowDropdown((prev) => !prev)}
        aria-label="Notifications"
      >
        <i className="las la-bell"></i>
        {unreadCount > 0 && (
          <span className="tp-header-action-badge" style={{ backgroundColor: '#EF4444' }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div
          className="notification-dropdown"
          style={{
            position: 'absolute',
            top: '120%',
            right: 0,
            width: '320px',
            background: '#fff',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            borderRadius: '8px',
            zIndex: 1001,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '15px',
              borderBottom: '1px solid #eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h6 style={{ margin: 0, fontWeight: 700 }}>Notifications</h6>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563EB',
                  fontSize: '12px',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '30px 15px', textAlign: 'center', color: '#6B7280' }}>
                <i
                  className="las la-bell-slash"
                  style={{ fontSize: '32px', marginBottom: '10px', display: 'block' }}
                ></i>
                No notifications yet
              </div>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <div
                  key={n._id}
                  onClick={() => handleNotificationClick(n)}
                  style={{
                    padding: '12px 15px',
                    borderBottom: '1px solid #f3f4f6',
                    backgroundColor: n.isRead ? 'transparent' : '#EFF6FF',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = n.isRead ? '#f9fafb' : '#DBEAFE';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = n.isRead ? 'transparent' : '#EFF6FF';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: '#111827' }}>
                      {n.title}
                    </span>
                    <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#4B5563', lineHeight: '1.4' }}>
                    {n.message}
                  </p>
                </div>
              ))
            )}
          </div>

          <div
            style={{
              padding: '10px 15px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #eee',
            }}
          >
            <Link
              to="/offers"
              onClick={() => setShowDropdown(false)}
              style={{ fontSize: '13px', color: '#16A34A', textDecoration: 'none', fontWeight: 600 }}
            >
              My Offers
            </Link>
            <Link
              to="/notifications"
              onClick={() => setShowDropdown(false)}
              style={{ fontSize: '13px', color: '#2563EB', textDecoration: 'none', fontWeight: 600 }}
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
