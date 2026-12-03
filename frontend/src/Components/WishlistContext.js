import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE = 'https://cctvshoppee.onrender.com/api';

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

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistCount, setWishlistCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [addingWishlistId, setAddingWishlistId] = useState(null);

  const refreshWishlist = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token || token === 'undefined') {
      setWishlistIds([]);
      const localWishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
      setWishlistCount(localWishlist.length);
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
      setWishlistCount(ids.length);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    }
  }, []);

  useEffect(() => {
    refreshWishlist();
    const handleAuthChange = () => {
      refreshWishlist();
    };
    window.addEventListener('authChange', handleAuthChange);
    return () => window.removeEventListener('authChange', handleAuthChange);
  }, [refreshWishlist]);

  const updateWishlistCount = useCallback((count) => {
    setWishlistCount(count);
  }, []);

  const toggleWishlist = useCallback(
    async (productId, onUnauthenticated) => {
      const token = localStorage.getItem('token');
      if (!token || token === 'undefined') {
        toast.info('Please log in to save items to your wishlist');
        if (onUnauthenticated) onUnauthenticated();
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
            setWishlistCount(next.length);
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
            setWishlistCount(next.length);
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
    },
    [wishlistIds]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistCount,
        updateWishlistCount,
        wishlistIds,
        addingWishlistId,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
