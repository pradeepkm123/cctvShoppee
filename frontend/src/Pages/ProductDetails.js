import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import RelatedProduct from '../Components/RelatedProduct';
import { UserContext } from '../context/UserContext';
import { WishlistContext } from '../Components/WishlistContext';
import '../Pages/ProductDetails.css';

const API_BASE = 'https://cctvshoppee.onrender.com/api';
const FILE_HOST = 'https://cctvshoppee.onrender.com';
const VISIBLE_THUMBS = 5;

const toAbsUrl = (u) => {
  if (!u) return '';
  let s = String(u).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;
  if (!s.toLowerCase().startsWith('uploads/')) {
    s = 'uploads/' + s.replace(/^\/+/, '');
  }
  return `${FILE_HOST}/${s}`;
};

const useRatingStats = (reviews) =>
  useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    reviews.forEach((r) => {
      const val = Math.min(5, Math.max(1, Number(r?.rating) || 0));
      counts[val] += 1;
      sum += val;
    });
    const total = reviews.length;
    const average = total ? sum / total : 0;
    let highestStar = 0;
    let highestCount = -1;
    for (let s = 1; s <= 5; s++) {
      if (counts[s] > highestCount || (counts[s] === highestCount && s > highestStar)) {
        highestCount = counts[s];
        highestStar = s;
      }
    }
    return { counts, total, average, highestStar };
  }, [reviews]);

const useProductMedia = (product) =>
  useMemo(() => {
    if (!product) return { thumbs: [], activeMedia: null };
    const thumbs = [];
    if (product.media?.length) {
      product.media.forEach((m) => thumbs.push({ type: m.type || 'image', url: toAbsUrl(m.file || m) }));
    } else {
      (product.images || []).forEach((u) => thumbs.push({ type: 'image', url: toAbsUrl(u) }));
      (product.videos || []).forEach((u) => thumbs.push({ type: 'video', url: toAbsUrl(u) }));
    }
    if (thumbs.length === 0 && product.image) {
      thumbs.push({ type: 'image', url: toAbsUrl(product.image) });
    }
    const activeMedia = thumbs[0] || null;
    return { thumbs, activeMedia };
  }, [product]);

const MediaViewer = ({ activeMedia, mainVideoRef, productName, onWishlistClick, isWishlisted, wishlistBusy }) => (
  <div
    style={{
      position: 'relative',
      flex: 1,
      minHeight: '380px',
      height: '440px',
      backgroundColor: '#FFFFFF',
      border: '1px solid #E2E8F0',
      borderRadius: '10px',
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    }}
  >
    <button
      type="button"
      onClick={onWishlistClick}
      disabled={wishlistBusy}
      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
      style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        zIndex: 3,
        width: '38px',
        height: '38px',
        borderRadius: '50%',
        border: isWishlisted ? '1px solid #FECACA' : '1px solid #E2E8F0',
        backgroundColor: isWishlisted ? '#FEF2F2' : '#FFFFFF',
        color: isWishlisted ? '#EF4444' : '#94A3B8',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '19px',
        cursor: wishlistBusy ? 'wait' : 'pointer',
        transition: 'all 0.18s ease',
      }}
    >
      <i className={isWishlisted ? 'las la-heart' : 'lar la-heart'}></i>
    </button>

    {activeMedia?.type === 'image' && (
      <img
        src={activeMedia.url}
        alt={productName}
        draggable="false"
        loading="lazy"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
        }}
        onError={(e) => {
          e.currentTarget.src = '/no-image.png';
        }}
      />
    )}

    {activeMedia?.type === 'video' && (
      <video
        src={activeMedia.url}
        ref={mainVideoRef}
        controls
        preload="metadata"
        aria-label="Product video"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          borderRadius: '8px',
        }}
      />
    )}
  </div>
);

const ThumbnailRail = ({
  thumbs,
  activeMedia,
  onThumbClick,
  thumbStart,
  setThumbStart,
  visibleCount,
}) => {
  const canMoveUp = thumbStart > 0;
  const canMoveDown = thumbs.length > visibleCount && thumbStart < thumbs.length - visibleCount;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '68px', flexShrink: 0 }}>
      {thumbs.length > visibleCount && (
        <button
          type="button"
          onClick={() => setThumbStart((s) => Math.max(0, s - 1))}
          disabled={!canMoveUp}
          aria-label="Previous thumbnails"
          style={{
            width: '100%',
            height: '24px',
            borderRadius: '6px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            color: canMoveUp ? '#0F172A' : '#CBD5E1',
            fontSize: '11px',
            cursor: canMoveUp ? 'pointer' : 'not-allowed',
          }}
        >
          ▲
        </button>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
        {thumbs.slice(thumbStart, thumbStart + visibleCount).map((m, i) => {
          const idx = thumbStart + i;
          const isActive = activeMedia?.url === m.url;
          return (
            <button
              key={`${m.type}-${idx}`}
              type="button"
              onClick={() => onThumbClick(m)}
              aria-label={m.type === 'image' ? 'Image thumbnail' : 'Video thumbnail'}
              style={{
                width: '66px',
                height: '66px',
                borderRadius: '8px',
                border: isActive ? '2px solid #2874F0' : '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                padding: '4px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {m.type === 'image' ? (
                <img
                  src={m.url}
                  alt={`thumb-${idx}`}
                  loading="lazy"
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                />
              ) : (
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  <video
                    src={m.url}
                    muted
                    aria-label="Video thumbnail"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }}
                  />
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                      backgroundColor: 'rgba(15,23,42,0.45)',
                      fontSize: '14px',
                    }}
                  >
                    ▶
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {thumbs.length > visibleCount && (
        <button
          type="button"
          onClick={() => setThumbStart((s) => Math.min(Math.max(0, thumbs.length - visibleCount), s + 1))}
          disabled={!canMoveDown}
          aria-label="Next thumbnails"
          style={{
            width: '100%',
            height: '24px',
            borderRadius: '6px',
            border: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            color: canMoveDown ? '#0F172A' : '#CBD5E1',
            fontSize: '11px',
            cursor: canMoveDown ? 'pointer' : 'not-allowed',
          }}
        >
          ▼
        </button>
      )}
    </div>
  );
};

const getRatingColor = (rating) => {
  const val = Number(rating) || 0;
  if (val >= 3) return '#388E3C';
  if (val === 2) return '#FF9F00';
  return '#FF6161';
};

const getRatingHeadline = (rating) => {
  const val = Math.round(Number(rating) || 0);
  if (val >= 5) return 'Terrific purchase';
  if (val === 4) return 'Very Good';
  if (val === 3) return 'Decent product';
  if (val === 2) return 'Could be better';
  return 'Unsatisfactory';
};

const RatingBreakdown = ({ ratingStats }) => {
  const percent = (count, total) => (total ? Math.round((count / total) * 100) : 0);
  const barColors = { 5: '#388E3C', 4: '#388E3C', 3: '#388E3C', 2: '#FF9F00', 1: '#FF6161' };

  return (
    <div>
      {[5, 4, 3, 2, 1].map((star) => {
        const c = ratingStats.counts[star] || 0;
        const p = percent(c, ratingStats.total);
        return (
          <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '5px 0' }}>
            <div style={{ width: '32px', fontSize: '12px', fontWeight: 600, color: '#212121', textAlign: 'right' }}>
              {star} ★
            </div>
            <div style={{ flex: 1, height: '5px', backgroundColor: '#F0F0F0', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${p}%`,
                  height: '100%',
                  borderRadius: '999px',
                  backgroundColor: barColors[star],
                }}
              />
            </div>
            <div style={{ width: '30px', fontSize: '12px', color: '#878787', textAlign: 'right' }}>{c}</div>
          </div>
        );
      })}
    </div>
  );
};

const STAR_LABELS = {
  1: 'Very Bad',
  2: 'Bad',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

const ReviewForm = ({ onSubmit, accountUserName }) => {
  const [selectedRating, setSelectedRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const displayStar = hoverRating || selectedRating;

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#212121', marginBottom: '6px' }}>
          Rate this product *
        </label>
        <input type="hidden" name="rating" value={selectedRating} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setSelectedRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`Rate ${star} star`}
              style={{
                border: 'none',
                background: 'none',
                padding: '2px',
                cursor: 'pointer',
                fontSize: '24px',
                lineHeight: 1,
                color: star <= displayStar ? '#FFB400' : '#D1D5DB',
              }}
            >
              ★
            </button>
          ))}
          <span style={{ marginLeft: '8px', fontSize: '13px', fontWeight: 700, color: getRatingColor(displayStar) }}>
            {STAR_LABELS[displayStar]}
          </span>
        </div>
      </div>

      {accountUserName ? (
        <div>
          <input type="hidden" name="name" value={accountUserName} />
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '13px',
              color: '#1E3A8A',
            }}
          >
            <i className="las la-user-check" style={{ fontSize: '17px', color: '#2874F0' }}></i>
            <span>
              Reviewing as <strong>{accountUserName}</strong>
            </span>
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="name" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#212121', marginBottom: '4px' }}>
            Your Name *
          </label>
          <input
            name="name"
            id="name"
            type="text"
            placeholder="Enter your name"
            required
            className="form-control form-control-sm"
            style={{ borderRadius: '6px' }}
          />
        </div>
      )}

      <div>
        <label htmlFor="comment" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#212121', marginBottom: '4px' }}>
          Review Description *
        </label>
        <textarea
          id="comment"
          name="comment"
          rows="3"
          placeholder="Description..."
          required
          className="form-control form-control-sm"
          style={{ borderRadius: '6px' }}
        ></textarea>
      </div>

      <div>
        <button
          type="submit"
          style={{
            backgroundColor: '#FB641B',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '4px',
            padding: '10px 26px',
            fontSize: '13.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            cursor: 'pointer',
          }}
        >
          Submit
        </button>
      </div>
    </form>
  );
};

const LoginDialog = ({ show, onClose, onLogin, action }) =>
  show ? (
    <div className="login-dialog-overlay" role="dialog" aria-modal="true">
      <div className="login-dialog" role="document">
        <button type="button" className="login-dialog-close" onClick={onClose} aria-label="Close dialog">
          &times;
        </button>
        <h3>Please Log In</h3>
        <p>
          You need to log in to{' '}
          {action === 'cart' ? 'add this product to your cart.' : 'add this product to your wishlist.'}
        </p>
        <div className="dialog-actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="button" onClick={onLogin}>Log In</button>
        </div>
      </div>
    </div>
  ) : null;

export default function ProductDetails() {
  const { id } = useParams();
  const { user: contextUser } = useContext(UserContext) || {};
  const { wishlistCount, updateWishlistCount } = useContext(WishlistContext) || {};
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [userId, setUserId] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [accountUserName, setAccountUserName] = useState(contextUser?.name || '');
  const [activeMedia, setActiveMedia] = useState(null);
  const [thumbStart, setThumbStart] = useState(0);
  const [activeTab, setActiveTab] = useState('specs');
  const [showReviewComposer, setShowReviewComposer] = useState(false);
  const [showAllReviewsModal, setShowAllReviewsModal] = useState(false);
  const [reviewStarFilter, setReviewStarFilter] = useState(0);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [dialogAction, setDialogAction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const mainVideoRef = useRef(null);

  const { thumbs } = useProductMedia(product);
  const ratingStats = useRatingStats(reviews);

  useEffect(() => {
    if (contextUser?.name) {
      setAccountUserName(contextUser.name);
      return;
    }
    const token = localStorage.getItem('token');
    if (token) {
      axios
        .get(`${API_BASE}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((userRes) => {
          const fetchedName = userRes?.data?.data?.name;
          if (fetchedName) setAccountUserName(fetchedName);
        })
        .catch(() => { });
    }
  }, [contextUser]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(atob(base64));
            setUserId(payload.userId);
            localStorage.setItem('userId', payload.userId);
          } catch (decodeErr) {
            console.error('Error decoding token:', decodeErr);
          }
        }
        const [productRes, reviewsRes] = await Promise.all([
          axios.get(`${API_BASE}/products/${id}`),
          axios.get(`${API_BASE}/reviews/${id}`),
        ]);
        const prod = productRes.data;
        setProduct(prod);
        setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : []);
        if (prod) {
          const firstMedia =
            (prod.media && prod.media[0]) ||
            (prod.images?.length && { type: 'image', file: prod.images[0] }) ||
            (prod.videos?.length && { type: 'video', file: prod.videos[0] }) ||
            (prod.image && { type: 'image', file: prod.image }) ||
            null;
          if (firstMedia) {
            const url = toAbsUrl(firstMedia.file || firstMedia);
            const typeGuess =
              firstMedia.type || (prod.images?.some((x) => toAbsUrl(x) === url) ? 'image' : 'video');
            setActiveMedia({ type: typeGuess, url });
          }
        }
      } catch (fetchErr) {
        console.error('Error fetching data:', fetchErr);
        setError(fetchErr.response?.data?.message || 'Failed to load product details.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !userId) {
      setIsWishlisted(false);
      return;
    }
    axios
      .get(`${API_BASE}/wishlist/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        const matched = list.some((item) => String(item?._id || item?.product?._id || item) === String(id));
        setIsWishlisted(matched);
        if (typeof updateWishlistCount === 'function') {
          updateWishlistCount(list.length);
        }
      })
      .catch(() => {});
  }, [userId, id, updateWishlistCount]);

  useEffect(() => {
    if (activeMedia?.type === 'video' && mainVideoRef.current) {
      const timer = setTimeout(() => {
        try {
          mainVideoRef.current.play().catch(() => { });
        } catch (playErr) {
          console.error('Error playing video:', playErr);
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [activeMedia]);

  const isLoggedIn = () => localStorage.getItem('token') !== null;
  const handleQuantityChange = (e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1));
  const handleIncrement = () => setQuantity((q) => q + 1);
  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1));

  const handleAddToCart = async () => {
    if (!isLoggedIn()) {
      setDialogAction('cart');
      setShowLoginDialog(true);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE}/cart/add`,
        { productId: id, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Product added to cart!');
      navigate('/cart');
    } catch (cartErr) {
      toast.error(cartErr.response?.data?.message || 'Failed to add product to cart.');
    }
  };

  const handleBuyNow = () => {
    if (!isLoggedIn()) {
      toast.info('Please log in to buy this product.');
      navigate('/login');
      return;
    }
    const subtotal = Number(product?.newPrice || 0) * quantity;
    const shippingCharges = subtotal >= 500 ? 0 : 100;
    const discount = subtotal > 1000 ? subtotal * 0.1 : 0;
    const deliveryCharges = subtotal >= 2000 ? 0 : 100;
    const packagingFee = 80;
    const gst = Math.round(subtotal * 0.18);
    const totalAmount = Math.round(
      subtotal + shippingCharges + deliveryCharges + packagingFee - discount + gst
    );

    navigate('/checkout', {
      state: {
        cartDetails: {
          cart: [{ product, quantity }],
          shippingCharges,
          deliveryCharges,
          packagingFee,
          installationFee: 0,
          discount,
          gst,
          totalAmount,
        },
      },
    });
  };

  const handleToggleWishlist = async () => {
    if (!isLoggedIn()) {
      setDialogAction('wishlist');
      setShowLoginDialog(true);
      return;
    }
    if (wishlistBusy) return;
    try {
      setWishlistBusy(true);
      const token = localStorage.getItem('token');
      const activeUserId = userId || localStorage.getItem('userId');
      if (isWishlisted) {
        await axios.post(
          `${API_BASE}/wishlist/remove`,
          { userId: activeUserId, productId: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsWishlisted(false);
        if (typeof updateWishlistCount === 'function') {
          updateWishlistCount(Math.max(0, (wishlistCount || 1) - 1));
        }
        toast.info('Removed from wishlist');
      } else {
        const { data } = await axios.post(
          `${API_BASE}/wishlist/add`,
          { userId: activeUserId, productId: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setIsWishlisted(true);
        if (data?.message === 'Product added to wishlist') {
          if (typeof updateWishlistCount === 'function') {
            updateWishlistCount((wishlistCount || 0) + 1);
          }
          toast.success('Added to wishlist!');
        } else {
          toast.info('Already in your wishlist!');
        }
      }
    } catch (wishErr) {
      toast.error(wishErr.response?.data?.message || 'Failed to update wishlist.');
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleShareOnWhatsApp = (e) => {
    e.preventDefault();
    const productUrl = window.location.href;
    window.open(`https://wa.me/?text=${encodeURIComponent(`Check out this product: ${productUrl}`)}`, '_blank');
  };

  const handleShareOnYouTube = (e) => {
    e.preventDefault();
    const productUrl = window.location.href;
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(productUrl)}`, '_blank');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const { name, rating, comment } = e.target.elements;
    const reviewerName = accountUserName || name?.value || 'Customer';
    try {
      const response = await axios.post(`${API_BASE}/reviews`, {
        productId: id,
        name: reviewerName,
        rating: parseInt(rating.value, 10),
        comment: comment.value,
      });
      if (response.status === 201) {
        toast.success('Review submitted successfully!');
        setReviews((prev) => [...prev, response.data]);
        setShowReviewComposer(false);
        e.target.reset();
      }
    } catch (revErr) {
      toast.error(revErr.response?.data?.message || 'Failed to submit review.');
    }
  };

  const getVoterId = () => {
    if (userId) return String(userId);
    let guestId = localStorage.getItem('reviewVoterId');
    if (!guestId) {
      guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem('reviewVoterId', guestId);
    }
    return guestId;
  };

  const toggleReviewVote = async (review, direction) => {
    if (!review?._id) return;
    const voterId = getVoterId();
    const prevReviews = reviews;

    // Optimistic update
    setReviews((curr) =>
      curr.map((item) => {
        if (item._id !== review._id) return item;
        const likedSet = new Set(Array.isArray(item.likedBy) ? item.likedBy : []);
        const dislikedSet = new Set(Array.isArray(item.dislikedBy) ? item.dislikedBy : []);
        if (direction === 'up') {
          if (likedSet.has(voterId)) likedSet.delete(voterId);
          else {
            likedSet.add(voterId);
            dislikedSet.delete(voterId);
          }
        } else if (dislikedSet.has(voterId)) {
          dislikedSet.delete(voterId);
        } else {
          dislikedSet.add(voterId);
          likedSet.delete(voterId);
        }
        const likedBy = Array.from(likedSet);
        const dislikedBy = Array.from(dislikedSet);
        return {
          ...item,
          likedBy,
          dislikedBy,
          likes: likedBy.length,
          dislikes: dislikedBy.length,
        };
      })
    );

    try {
      const { data } = await axios.post(`${API_BASE}/reviews/${review._id}/vote`, {
        action: direction,
        voterId,
      });
      if (data?.success && data.review) {
        setReviews((curr) =>
          curr.map((item) => (item._id === review._id ? data.review : item))
        );
      }
    } catch (voteErr) {
      setReviews(prevReviews);
      toast.error(voteErr.response?.data?.message || 'Unable to save vote right now.');
    }
  };

  const renderReviewRow = (review, index, totalInList) => {
    const reviewKey = review._id || index;
    const voterId = getVoterId();
    const likedList = Array.isArray(review.likedBy) ? review.likedBy : [];
    const dislikedList = Array.isArray(review.dislikedBy) ? review.dislikedBy : [];
    const upCount = typeof review.likes === 'number' ? review.likes : likedList.length;
    const downCount = typeof review.dislikes === 'number' ? review.dislikes : dislikedList.length;
    const isLiked = likedList.includes(voterId);
    const isDisliked = dislikedList.includes(voterId);
    const ratingBg = getRatingColor(review.rating);
    const formattedDate = review.date
      ? new Date(review.date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
      : '';

    return (
      <div
        key={reviewKey}
        style={{
          padding: '18px 4px',
          borderBottom: index < totalInList - 1 ? '1px solid #F0F0F0' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              backgroundColor: ratingBg,
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '4px',
            }}
          >
            {review.rating} ★
          </span>
          <strong style={{ fontSize: '14.5px', color: '#212121' }}>
            {getRatingHeadline(review.rating)}
          </strong>
        </div>

        <p
          style={{
            margin: '0 0 12px',
            fontSize: '14px',
            color: '#212121',
            lineHeight: 1.55,
            whiteSpace: 'pre-line',
          }}
        >
          {review.comment}
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '12px',
            color: '#878787',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontWeight: 600, color: '#878787' }}>{review.name}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <i className="las la-check-circle" style={{ fontSize: '14px', color: '#878787' }}></i>
              Certified Buyer
            </span>
            {formattedDate && <span>{formattedDate}</span>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              onClick={() => toggleReviewVote(review, 'up')}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                color: isLiked ? '#2874F0' : '#878787',
                fontSize: '12.5px',
                fontWeight: isLiked ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <i className="las la-thumbs-up" style={{ fontSize: '16px' }}></i>
              <span>{upCount}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleReviewVote(review, 'down')}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                color: isDisliked ? '#DC2626' : '#878787',
                fontSize: '12.5px',
                fontWeight: isDisliked ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <i className="las la-thumbs-down" style={{ fontSize: '16px' }}></i>
              <span>{downCount}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh' }}>
        <Navbar />
        <div style={{ padding: '80px 20px', textAlign: 'center', color: '#64748B' }}>
          <div className="spinner-border text-primary" role="status"></div>
          <p style={{ marginTop: '12px' }}>Loading product details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh' }}>
        <Navbar />
        <div className="container py-5">
          <div className="alert alert-danger">{error || 'Product not found.'}</div>
        </div>
        <Footer />
      </div>
    );
  }

  const displayCategory = product.category
    ? typeof product.category === 'string'
      ? product.category.toUpperCase()
      : product.category?.name?.toUpperCase()
    : 'CCTV CAMERA';

  const newPrice = Number(product.newPrice ?? 0);
  const oldPrice = Number(product.oldPrice ?? 0);
  const discountPct =
    oldPrice > newPrice ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0;

  const specUrl = product.specification ? toAbsUrl(product.specification) : null;
  const brochureUrl = product.brochure ? toAbsUrl(product.brochure) : null;

  const highlightRows = [
    { label: 'SKU', value: product.sku },
    { label: 'Category', value: displayCategory },
    { label: 'Brand', value: product.brand },
    { label: 'Product Type', value: product.productType },
    { label: 'Night Vision', value: product.nightVersion },
    { label: 'Camera Type', value: product.cameraType },
    { label: 'Mega Pixel', value: product.megaPixel },
    { label: 'Audio Channel', value: product.audioChannel },
  ].filter((row) => row.value);

  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @media (min-width: 992px) {
          .fk-gallery-sticky {
            position: sticky;
            top: 86px;
          }
        }
      `}</style>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '36px' }}>
        {/* Breadcrumb */}
        <div className="container" style={{ maxWidth: '1360px', paddingTop: '14px', paddingBottom: '10px' }}>
          <div style={{ fontSize: '12.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
            <span>›</span>
            <Link to={`/product?category=${encodeURIComponent(displayCategory)}`} style={{ color: '#64748B', textDecoration: 'none' }}>
              {displayCategory}
            </Link>
            <span>›</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>{product.name}</span>
          </div>
        </div>

        {/* Flipkart Top Product Showcase Card */}
        <div className="container" style={{ maxWidth: '1360px' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
              padding: '22px',
            }}
          >
            <div className="row g-4 align-items-start">
              {/* LEFT: Sticky Flipkart Gallery + ADD TO CART / BUY NOW */}
              <div className="col-lg-5 fk-gallery-sticky">
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <ThumbnailRail
                    thumbs={thumbs}
                    activeMedia={activeMedia}
                    onThumbClick={setActiveMedia}
                    thumbStart={thumbStart}
                    setThumbStart={setThumbStart}
                    visibleCount={VISIBLE_THUMBS}
                  />
                  <MediaViewer
                    activeMedia={activeMedia}
                    mainVideoRef={mainVideoRef}
                    productName={product.name}
                    onWishlistClick={handleToggleWishlist}
                    isWishlisted={isWishlisted}
                    wishlistBusy={wishlistBusy}
                  />
                </div>

                {/* Flipkart Signature Dual CTAs */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={product.stock <= 0}
                    style={{
                      height: '50px',
                      border: 'none',
                      borderRadius: '8px',
                      backgroundColor: product.stock <= 0 ? '#CBD5E1' : '#FF9F00',
                      color: '#FFFFFF',
                      fontSize: '15px',
                      fontWeight: 700,
                      letterSpacing: '0.4px',
                      cursor: product.stock <= 0 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 3px 10px rgba(255, 159, 0, 0.25)',
                    }}
                  >
                    <i className="las la-shopping-cart" style={{ fontSize: '20px' }}></i>
                    ADD TO CART
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={product.stock <= 0}
                    style={{
                      height: '50px',
                      border: 'none',
                      borderRadius: '8px',
                      backgroundColor: product.stock <= 0 ? '#94A3B8' : '#FB641B',
                      color: '#FFFFFF',
                      fontSize: '15px',
                      fontWeight: 700,
                      letterSpacing: '0.4px',
                      cursor: product.stock <= 0 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 3px 10px rgba(251, 100, 27, 0.25)',
                    }}
                  >
                    <i className="las la-bolt" style={{ fontSize: '20px' }}></i>
                    BUY NOW
                  </button>
                </div>
              </div>

              {/* RIGHT: Flipkart Product Details */}
              <div className="col-lg-7">
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px', marginBottom: '4px' }}>
                  {displayCategory}
                </div>

                <h1 style={{ fontSize: '21px', fontWeight: 600, color: '#0F172A', lineHeight: 1.4, margin: '0 0 10px' }}>
                  {product.name}
                </h1>

                {/* Rating + Assured + Stock Badges */}
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: '#16A34A',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    {ratingStats.total ? ratingStats.average.toFixed(1) : '4.5'} ★
                  </span>
                  <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#64748B' }}>
                    {ratingStats.total} Ratings &amp; Reviews
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      backgroundColor: '#EFF6FF',
                      color: '#2874F0',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: '1px solid #BFDBFE',
                    }}
                  >
                    <i className="las la-shield-alt" style={{ fontSize: '14px' }}></i>
                    CCTV Shoppee Assured
                  </span>

                  {product.stock <= 0 ? (
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#DC2626', backgroundColor: '#FEF2F2', padding: '3px 9px', borderRadius: '999px' }}>
                      Out of Stock
                    </span>
                  ) : product.stock <= 5 ? (
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#EA580C', backgroundColor: '#FFF7ED', padding: '3px 9px', borderRadius: '999px' }}>
                      Hurry, Only {product.stock} left!
                    </span>
                  ) : (
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A', backgroundColor: '#ECFDF5', padding: '3px 9px', borderRadius: '999px' }}>
                      In Stock
                    </span>
                  )}
                </div>

                {/* Special Price Block */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#16A34A', marginBottom: '2px' }}>
                    Special price
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '29px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{newPrice.toLocaleString('en-IN')}
                    </span>
                    {oldPrice > newPrice && (
                      <span style={{ fontSize: '16px', color: '#94A3B8', textDecoration: 'line-through' }}>
                        ₹{oldPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                    {discountPct > 0 && (
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#16A34A' }}>
                        {discountPct}% off
                      </span>
                    )}
                  </div>
                </div>

                {/* Flipkart-Style Available Offers */}
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                    Available offers
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#334155' }}>
                    {product.offers && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="las la-tag" style={{ color: '#16A34A', fontSize: '16px' }}></i>
                        <span><strong>Special Offer:</strong> {product.offers}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="las la-tag" style={{ color: '#16A34A', fontSize: '16px' }}></i>
                      <span>
                        <strong>SuperCoins:</strong> Earn SuperCoins &amp; redeem up to ₹50 on Checkout
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <i className="las la-tag" style={{ color: '#16A34A', fontSize: '16px' }}></i>
                      <span>
                        <strong>Coupons &amp; Personalized Deals:</strong>{' '}
                        <Link to="/offers" style={{ color: '#2874F0', fontWeight: 600, textDecoration: 'none' }}>
                          Check My Offers →
                        </Link>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quantity + Description */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#475569' }}>Quantity:</span>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      backgroundColor: '#F8FAFC',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      onClick={handleDecrement}
                      aria-label="Decrease quantity"
                      style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', fontWeight: 700, fontSize: '16px', cursor: 'pointer' }}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={handleQuantityChange}
                      aria-label="Product quantity"
                      style={{
                        width: '46px',
                        height: '34px',
                        padding: 0,
                        border: 'none',
                        borderLeft: '1px solid #E2E8F0',
                        borderRight: '1px solid #E2E8F0',
                        textAlign: 'center',
                        fontWeight: 700,
                        fontSize: '14px',
                        color: '#0F172A',
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleIncrement}
                      aria-label="Increase quantity"
                      style={{ width: '34px', height: '34px', border: 'none', background: 'transparent', fontWeight: 700, fontSize: '16px', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {product.description && (
                  <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, marginBottom: '16px' }}>
                    {product.description}
                  </p>
                )}

                {/* Key Highlights & Specifications Table */}
                {highlightRows.length > 0 && (
                  <div
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      marginBottom: '16px',
                    }}
                  >
                    <div
                      style={{
                        padding: '10px 14px',
                        backgroundColor: '#F8FAFC',
                        borderBottom: '1px solid #E2E8F0',
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Key Specifications
                    </div>
                    <div className="row g-0">
                      {highlightRows.map((row) => (
                        <div
                          key={row.label}
                          className="col-sm-6"
                          style={{
                            padding: '9px 14px',
                            borderBottom: '1px solid #F1F5F9',
                            display: 'flex',
                            gap: '8px',
                            fontSize: '13px',
                          }}
                        >
                          <span style={{ color: '#64748B', minWidth: '105px' }}>{row.label}</span>
                          <strong style={{ color: '#0F172A' }}>{row.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Share & Actions Row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', paddingTop: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <button
                      type="button"
                      onClick={handleToggleWishlist}
                      disabled={wishlistBusy}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: isWishlisted ? '#EF4444' : '#334155',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: wishlistBusy ? 'wait' : 'pointer',
                        padding: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <i
                        className={isWishlisted ? 'las la-heart' : 'lar la-heart'}
                        style={{ color: isWishlisted ? '#EF4444' : '#94A3B8', fontSize: '16px' }}
                      ></i>
                      {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                    </button>

                    <Link
                      to="/contact"
                      style={{
                        color: '#2874F0',
                        fontSize: '13px',
                        fontWeight: 600,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <i className="las la-question-circle" style={{ fontSize: '16px' }}></i>
                      Ask a question
                    </Link>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#64748B' }}>
                    <span>Share:</span>
                    <a href="#!" onClick={handleShareOnWhatsApp} aria-label="Share on WhatsApp">
                      <i className="lab la-whatsapp" style={{ fontSize: '23px', color: '#16A34A' }}></i>
                    </a>
                    <a href="#!" onClick={handleShareOnYouTube} aria-label="Search on YouTube">
                      <i className="lab la-youtube" style={{ fontSize: '23px', color: '#DC2626' }}></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flipkart Tabbed Details & Reviews Card */}
        <div className="container" style={{ maxWidth: '1360px', marginTop: '14px' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
              padding: '20px 24px',
            }}
          >
            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E2E8F0', marginBottom: '20px', flexWrap: 'wrap' }}>
              {[
                { id: 'specs', label: 'Specifications' },
                { id: 'brochure', label: 'Download Brochure' },
                { id: 'reviews', label: `Ratings & Reviews (${reviews.length})` },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: active ? '3px solid #2874F0' : '3px solid transparent',
                      padding: '10px 4px',
                      fontSize: '15px',
                      fontWeight: active ? 700 : 600,
                      color: active ? '#2874F0' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'specs' && (
              <div>
                {specUrl ? (
                  <div className="brochure-embed" style={{ height: '650px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                    <iframe
                      src={`${specUrl}#toolbar=1`}
                      width="100%"
                      height="100%"
                      style={{ border: 'none' }}
                      title="Product Specification"
                      aria-label="Product specification PDF"
                    />
                  </div>
                ) : (
                  <p style={{ color: '#64748B', margin: 0 }}>No specification PDF uploaded for this product.</p>
                )}
              </div>
            )}

            {activeTab === 'brochure' && (
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '28px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 6px', fontWeight: 700, color: '#0F172A' }}>Product Brochure</h4>
                  <p style={{ margin: 0, color: '#64748B', fontSize: '14px' }}>
                    Download the official brochure to review complete technical details and features.
                  </p>
                </div>
                {brochureUrl ? (
                  <a
                    target="_blank"
                    href={brochureUrl}
                    rel="noreferrer"
                    download
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#2874F0',
                      color: '#FFFFFF',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <i className="las la-download" style={{ fontSize: '18px' }}></i>
                    Download Brochure
                  </a>
                ) : (
                  <span style={{ color: '#64748B', fontSize: '13.5px' }}>No brochure uploaded.</span>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (() => {
              const filteredReviews = reviewStarFilter
                ? reviews.filter((r) => Math.round(Number(r.rating)) === reviewStarFilter)
                : reviews;
              const previewReviews = filteredReviews.slice(0, 2);

              return (
                <div>
                  {/* Flipkart Ratings & Reviews Header + Rate Product Button */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginBottom: '20px',
                    }}
                  >
                    <h4 style={{ margin: 0, fontSize: '21px', fontWeight: 600, color: '#212121' }}>
                      Ratings &amp; Reviews
                    </h4>

                    <button
                      type="button"
                      onClick={() => setShowReviewComposer((prev) => !prev)}
                      style={{
                        backgroundColor: '#FFFFFF',
                        color: '#212121',
                        border: '1px solid #E0E0E0',
                        borderRadius: '4px',
                        padding: '9px 20px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                        cursor: 'pointer',
                      }}
                    >
                      {showReviewComposer ? 'Close Review Form' : 'Rate Product'}
                    </button>
                  </div>

                  {/* Flipkart Rating Summary Row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '24px',
                      paddingBottom: '20px',
                      borderBottom: '1px solid #F0F0F0',
                    }}
                  >
                    {/* Overall Rating Score */}
                    <div style={{ minWidth: '135px', textAlign: 'center' }}>
                      <div style={{ fontSize: '34px', fontWeight: 700, color: '#212121', lineHeight: 1.1 }}>
                        {ratingStats.total ? ratingStats.average.toFixed(1) : '0.0'}{' '}
                        <span style={{ fontSize: '26px' }}>★</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#878787', marginTop: '6px', lineHeight: 1.35 }}>
                        {ratingStats.total} {ratingStats.total === 1 ? 'Rating' : 'Ratings'} &amp;
                        <br />
                        {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
                      </div>
                    </div>

                    {/* 5-Star Horizontal Bars */}
                    <div style={{ flex: '1 1 260px', maxWidth: '340px' }}>
                      <RatingBreakdown ratingStats={ratingStats} />
                    </div>

                    {/* Star Filter Pills */}
                    <div style={{ flex: '1 1 220px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#878787', marginBottom: '8px' }}>
                        Filter by rating
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {[0, 5, 4, 3, 2, 1].map((starVal) => {
                          const active = reviewStarFilter === starVal;
                          return (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setReviewStarFilter(starVal)}
                              style={{
                                border: active ? '1px solid #2874F0' : '1px solid #E2E8F0',
                                backgroundColor: active ? '#EFF6FF' : '#FFFFFF',
                                color: active ? '#2874F0' : '#475569',
                                borderRadius: '999px',
                                padding: '4px 12px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              {starVal === 0 ? `All (${reviews.length})` : `${starVal} ★ (${ratingStats.counts[starVal] || 0})`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Rate Product Composer (Flipkart-style drawer/panel) */}
                  {showReviewComposer && (
                    <div
                      style={{
                        marginTop: '18px',
                        padding: '18px 20px',
                        backgroundColor: '#F9FAFB',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        maxWidth: '580px',
                      }}
                    >
                      <h5 style={{ margin: '0 0 12px', fontWeight: 700, fontSize: '16px', color: '#212121' }}>
                        Write a Review
                      </h5>
                      <ReviewForm onSubmit={handleSubmitReview} accountUserName={accountUserName} />
                    </div>
                  )}

                  {/* Full-width Flipkart Individual Review Rows */}
                  <div style={{ marginTop: '8px' }}>
                    {filteredReviews.length === 0 ? (
                      <div style={{ padding: '28px 0', color: '#878787', fontSize: '14px' }}>
                        {reviews.length === 0
                          ? 'No customer reviews yet. Click "Rate Product" to be the first to review!'
                          : `No ${reviewStarFilter}★ reviews found.`}
                      </div>
                    ) : (
                      <>
                        {previewReviews.map((review, index) =>
                          renderReviewRow(review, index, previewReviews.length)
                        )}

                        {reviews.length > 0 && (
                          <div style={{ borderTop: '1px solid #F0F0F0', paddingTop: '14px', marginTop: '4px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewStarFilter(0);
                                setShowAllReviewsModal(true);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: '4px 0',
                                color: '#2874F0',
                                fontSize: '15px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span>All {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
                              <i className="las la-angle-right" style={{ fontSize: '15px' }}></i>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Product Banners */}
        {(product.banner1 || product.banner2) && (
          <div className="container" style={{ maxWidth: '1360px', marginTop: '14px' }}>
            <div className="row g-3">
              {product.banner1 && (
                <div className={product.banner2 ? 'col-lg-6' : 'col-12'}>
                  <img
                    src={toAbsUrl(product.banner1)}
                    alt="Product Highlight 1"
                    style={{ width: '100%', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}
                  />
                </div>
              )}
              {product.banner2 && (
                <div className={product.banner1 ? 'col-lg-6' : 'col-12'}>
                  <img
                    src={toAbsUrl(product.banner2)}
                    alt="Product Highlight 2"
                    style={{ width: '100%', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Related Products */}
        <RelatedProduct productId={id} />
      </main>

      <Footer />
      <ToastContainer />

      {/* All Reviews Modal (Flipkart All Reviews View) */}
      {showAllReviewsModal && (() => {
        const modalReviews = reviewStarFilter
          ? reviews.filter((r) => Math.round(Number(r.rating)) === reviewStarFilter)
          : reviews;

        return (
          <div
            onClick={() => setShowAllReviewsModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.55)',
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
                borderRadius: '12px',
                maxWidth: '820px',
                width: '100%',
                maxHeight: '88vh',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 24px 48px rgba(15, 23, 42, 0.24)',
                overflow: 'hidden',
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '16px 22px',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <h5 style={{ margin: 0, fontWeight: 700, fontSize: '18px', color: '#0F172A' }}>
                    All Customer Reviews ({reviews.length})
                  </h5>
                  <div
                    style={{
                      fontSize: '12.5px',
                      color: '#64748B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {product.name}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllReviewsModal(false);
                      setShowReviewComposer(true);
                    }}
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#212121',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      padding: '6px 14px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Rate Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllReviewsModal(false)}
                    aria-label="Close all reviews"
                    style={{
                      border: 'none',
                      backgroundColor: '#F1F5F9',
                      color: '#334155',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      fontSize: '16px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <i className="las la-times"></i>
                  </button>
                </div>
              </div>

              {/* Modal Rating Breakdown & Filter Bar */}
              <div
                style={{
                  padding: '14px 22px',
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A' }}>
                    {ratingStats.total ? ratingStats.average.toFixed(1) : '0.0'} ★
                  </span>
                  <span style={{ fontSize: '12.5px', color: '#64748B' }}>
                    ({reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'})
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {[0, 5, 4, 3, 2, 1].map((starVal) => {
                    const active = reviewStarFilter === starVal;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewStarFilter(starVal)}
                        style={{
                          border: active ? '1px solid #2874F0' : '1px solid #CBD5E1',
                          backgroundColor: active ? '#EFF6FF' : '#FFFFFF',
                          color: active ? '#2874F0' : '#475569',
                          borderRadius: '999px',
                          padding: '3px 11px',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {starVal === 0 ? `All (${reviews.length})` : `${starVal} ★ (${ratingStats.counts[starVal] || 0})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable All Reviews Body */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '6px 22px 18px' }}>
                {modalReviews.length === 0 ? (
                  <div style={{ padding: '32px 0', textAlign: 'center', color: '#878787', fontSize: '14px' }}>
                    No {reviewStarFilter}★ reviews found.
                  </div>
                ) : (
                  modalReviews.map((review, index) => renderReviewRow(review, index, modalReviews.length))
                )}
              </div>
            </div>
          </div>
        );
      })()}

      <LoginDialog
        show={showLoginDialog}
        onClose={() => {
          setShowLoginDialog(false);
          setDialogAction(null);
        }}
        onLogin={() => {
          setShowLoginDialog(false);
          navigate('/login');
        }}
        action={dialogAction}
      />
    </div>
  );
}
