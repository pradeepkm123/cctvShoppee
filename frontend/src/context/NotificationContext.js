import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const NotificationContext = createContext();

const API_URL = process.env.REACT_APP_API_URL || 'https://cctvshoppee.onrender.com';

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  // Keep token synced when user logs in/out in same tab or across tabs
  useEffect(() => {
    const syncToken = () => {
      const current = localStorage.getItem('token');
      setToken((prev) => (prev !== current ? current : prev));
    };

    window.addEventListener('storage', syncToken);
    window.addEventListener('authChange', syncToken);
    return () => {
      window.removeEventListener('storage', syncToken);
      window.removeEventListener('authChange', syncToken);
    };
  }, []);

  const loadNotifications = useCallback(async (authToken) => {
    const activeToken = authToken || localStorage.getItem('token');
    if (!activeToken || activeToken === 'undefined') {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });

      const data = response.data;
      const list = Array.isArray(data) ? data : data?.notifications || [];
      const unread = Array.isArray(data)
        ? list.filter((n) => !n.isRead).length
        : data?.unreadCount ?? list.filter((n) => !n.isRead).length;

      setNotifications(list);
      setUnreadCount(unread);
    } catch (error) {
      console.error('Notification loading error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token || token === 'undefined') {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    let active = true;
    const socket = io(API_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    loadNotifications(token);

    socket.on('newNotification', (notification) => {
      if (!active || !notification) return;

      setNotifications((prev) => {
        if (prev.some((item) => item._id === notification._id)) {
          return prev;
        }
        return [notification, ...prev];
      });

      if (!notification.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [token, loadNotifications]);

  const markAsRead = async (id) => {
    const activeToken = token || localStorage.getItem('token');
    if (!activeToken) return;

    const target = notifications.find((n) => n._id === id);
    const wasUnread = target ? !target.isRead : false;

    try {
      const response = await axios.put(
        `${API_URL}/api/notifications/read/${id}`,
        {},
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );

      const updated = response.data?.notification || response.data;
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...updated, isRead: true } : item))
      );

      if (typeof response.data?.unreadCount === 'number') {
        setUnreadCount(response.data.unreadCount);
      } else if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  };

  const markAllAsRead = async () => {
    const activeToken = token || localStorage.getItem('token');
    if (!activeToken) return;

    try {
      await axios.put(
        `${API_URL}/api/notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${activeToken}` } }
      );
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Mark all as read error:', error);
    }
  };

  const deleteNotification = async (id) => {
    const activeToken = token || localStorage.getItem('token');
    if (!activeToken) return;

    const target = notifications.find((n) => n._id === id);
    const wasUnread = target ? !target.isRead : false;

    try {
      const response = await axios.delete(`${API_URL}/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setNotifications((prev) => prev.filter((item) => item._id !== id));
      if (typeof response.data?.unreadCount === 'number') {
        setUnreadCount(response.data.unreadCount);
      } else if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Delete notification error:', error);
    }
  };

  const value = {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications: () => loadNotifications(token),
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
