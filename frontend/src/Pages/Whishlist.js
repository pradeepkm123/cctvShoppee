import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import './Wishlist.css';
import { WishlistContext } from '../Components/WishlistContext';
import myWishlist from '../Image/mywishlist.png';

// MUI dialog for "added to cart"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
  Box
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const API_BASE = 'https://cctvshoppee.onrender.com/api';
const FILE_HOST = 'https://cctvshoppee.onrender.com';

function Wishlist() {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);
  const { updateWishlistCount } = useContext(WishlistContext);

  // local UI states for add-to-cart flow
  const [addingId, setAddingId] = useState(null); // which product is being added
  const [addedItem, setAddedItem] = useState(null); // product object just added
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('No token found');
      navigate('/login');
      return;
    }

    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      const extractedUserId = payload.userId;
      setUserId(extractedUserId);
      localStorage.setItem('userId', extractedUserId);
    } catch (error) {
      console.error('Error decoding token:', error);
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE}/wishlist/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const wishlistData = response.data;
        setWishlist(wishlistData);
        localStorage.setItem('wishlist', JSON.stringify(wishlistData));
        updateWishlistCount(wishlistData.length);
      } catch (error) {
        console.error('Error fetching wishlist:', error);
        setError('Failed to fetch wishlist. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchWishlist();
    }
  }, [userId, updateWishlistCount]);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE}/wishlist/remove`,
        { userId, productId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedWishlist = wishlist.filter(item => item._id !== productId);
      setWishlist(updatedWishlist);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      updateWishlistCount(updatedWishlist.length);
    } catch (error) {
      console.error('Error removing product from wishlist:', error);
      setError('Failed to remove product from wishlist. Please try again later.');
    }
  };

  // Add a wishlist product directly to cart, then remove from wishlist and show dialog
  const handleAddToCart = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // find product details for dialog
      const product = wishlist.find(p => p._id === productId) || null;

      setAddingId(productId);

      // 1) Add to cart (adjust payload if your backend expects userId, etc.)
      await axios.post(
        `${API_BASE}/cart/add`,
        { productId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2) Remove from wishlist (backend + UI)
      await axios.post(
        `${API_BASE}/wishlist/remove`,
        { userId, productId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedWishlist = wishlist.filter(item => item._id !== productId);
      setWishlist(updatedWishlist);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      updateWishlistCount(updatedWishlist.length);

      // 3) Open success dialog
      setAddedItem(product);
      setDialogOpen(true);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setError('Failed to add product to cart. Please try again later.');
    } finally {
      setAddingId(null);
    }
  };

  const handleGoToCart = () => {
    setDialogOpen(false);
    navigate('/cart');
  };

  const handleContinue = () => {
    setDialogOpen(false);
    navigate('/')
  };

  return (
    <div style={{ backgroundColor: '#F5F7FA', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '56px' }}>
        <section
          className="breadcrumb__area breadcrumb__style-2 include-bg"
          style={{ backgroundColor: '#F5F7FA', paddingTop: '34px', paddingBottom: '20px' }}
        >
          <div className="container">
            <div className="row">
              <div className="col-xxl-12">
                <div className="breadcrumb__content p-relative z-index-1">
                  <h3 className="breadcrumb__title" style={{ marginBottom: '4px' }}>My Wishlist</h3>
                  <div className="breadcrumb__list has-icon">
                    <span className="breadcrumb-icon">
                      <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1.42393 16H15.5759C15.6884 16 15.7962 15.9584 15.8758 15.8844C15.9553 15.8104 16 15.71 16 15.6054V6.29143C16 6.22989 15.9846 6.1692 15.9549 6.11422C15.9252 6.05923 15.8821 6.01147 15.829 5.97475L8.75305 1.07803C8.67992 1.02736 8.59118 1 8.5 1C8.40882 1 8.32008 1.02736 8.24695 1.07803L1.17098 5.97587C1.11791 6.01259 1.0748 6.06035 1.04511 6.11534C1.01543 6.17033 0.999976 6.23101 1 6.29255V15.6063C1.00027 15.7108 1.04504 15.8109 1.12451 15.8847C1.20398 15.9585 1.31165 16 1.42393 16ZM10.1464 15.2107H6.85241V10.6202H10.1464V15.2107ZM1.84866 6.48977L8.4999 1.88561L15.1517 6.48977V15.2107H10.9946V10.2256C10.9946 10.1209 10.95 10.0206 10.8704 9.94654C10.7909 9.87254 10.683 9.83096 10.5705 9.83096H6.42848C6.316 9.83096 6.20812 9.87254 6.12858 9.94654C6.04904 10.0206 6.00435 10.1209 6.00435 10.2256V15.2107H1.84806L1.84866 6.48977Z" fill="#55585B" stroke="#55585B" strokeWidth="0.5" />
                      </svg>
                    </span>
                    <span><Link to="/">Home</Link></span>
                    <span>Wishlist</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section style={{ paddingTop: '6px' }}>
          <div className="container">
            {error && (
              <div className="alert alert-danger" style={{ borderRadius: '10px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  padding: '16px 22px',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h5 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                    Saved Products
                  </h5>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#2874F0',
                      backgroundColor: '#EFF6FF',
                      borderRadius: '999px',
                      padding: '2px 10px',
                    }}
                  >
                    {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <Link
                  to="/product"
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#2874F0',
                    textDecoration: 'none',
                  }}
                >
                  + Browse More Products
                </Link>
              </div>

              {loading ? (
                <div style={{ padding: '48px 20px', textAlign: 'center', color: '#64748B' }}>
                  <CircularProgress size={28} />
                  <p style={{ marginTop: '12px', marginBottom: 0, fontSize: '14px' }}>
                    Loading your wishlist...
                  </p>
                </div>
              ) : wishlist.length > 0 ? (
                <div>
                  {wishlist.map((item, index) => {
                    const unitPrice = Number(item.newPrice ?? 0);
                    const mrpPrice = Number(item.price ?? 0);
                    const discountPct =
                      mrpPrice > unitPrice
                        ? Math.round(((mrpPrice - unitPrice) / mrpPrice) * 100)
                        : 0;
                    const imageSrc = item.image?.startsWith('http')
                      ? item.image
                      : `${FILE_HOST}/uploads/${item.image}`;

                    return (
                      <div
                        key={item._id}
                        style={{
                          padding: '20px 22px',
                          borderBottom: index < wishlist.length - 1 ? '1px solid #F1F5F9' : 'none',
                          display: 'flex',
                          gap: '18px',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                        }}
                      >
                        {/* Thumbnail */}
                        <Link
                          to={`/product/${item._id}`}
                          style={{
                            width: '100px',
                            height: '100px',
                            flexShrink: 0,
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            backgroundColor: '#FFFFFF',
                            padding: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <img
                            src={imageSrc}
                            alt={item.name}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                            onError={(e) => {
                              e.currentTarget.src = '/no-image.png';
                            }}
                          />
                        </Link>

                        {/* Product Name & Price */}
                        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                          <Link
                            to={`/product/${item._id}`}
                            style={{
                              display: 'block',
                              fontSize: '15.5px',
                              fontWeight: 600,
                              color: '#0F172A',
                              lineHeight: 1.4,
                              textDecoration: 'none',
                              marginBottom: '8px',
                            }}
                          >
                            {item.name}
                          </Link>

                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '18px', fontWeight: 700, color: '#2874F0' }}>
                              ₹{unitPrice.toLocaleString('en-IN')}
                            </span>
                            {mrpPrice > unitPrice && (
                              <>
                                <span style={{ fontSize: '13px', color: '#94A3B8', textDecoration: 'line-through' }}>
                                  ₹{mrpPrice.toLocaleString('en-IN')}
                                </span>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#16A34A' }}>
                                  {discountPct}% off
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginLeft: 'auto',
                            flexWrap: 'wrap',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleAddToCart(item._id)}
                            disabled={addingId === item._id}
                            style={{
                              minWidth: '154px',
                              height: '40px',
                              border: 'none',
                              borderRadius: '10px',
                              backgroundColor: addingId === item._id ? '#60A5FA' : '#2874F0',
                              color: '#FFFFFF',
                              fontSize: '13.5px',
                              fontWeight: 600,
                              cursor: addingId === item._id ? 'not-allowed' : 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              padding: '0 16px',
                              boxShadow: '0 3px 10px rgba(40, 116, 240, 0.2)',
                            }}
                          >
                            {addingId === item._id ? (
                              <>
                                <CircularProgress size={16} color="inherit" />
                                <span>Adding...</span>
                              </>
                            ) : (
                              <>
                                <i className="las la-cart-plus" style={{ fontSize: '19px' }}></i>
                                <span>Add To Cart</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveFromWishlist(item._id)}
                            title="Remove from wishlist"
                            aria-label="Remove from wishlist"
                            style={{
                              height: '40px',
                              borderRadius: '10px',
                              border: '1px solid #FECACA',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              fontSize: '13px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '0 14px',
                            }}
                          >
                            <i className="las la-trash-alt" style={{ fontSize: '16px' }}></i>
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '56px 24px' }}>
                  <img
                    src={myWishlist}
                    alt="Empty Wishlist"
                    style={{ width: '130px', height: 'auto', marginBottom: '14px' }}
                  />
                  <h5 style={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                    Your Wishlist is empty
                  </h5>
                  <p style={{ color: '#64748B', fontSize: '14px', marginBottom: '20px' }}>
                    Save your favorite CCTV cameras and accessories here to buy later.
                  </p>
                  <Link
                    to="/product"
                    className="btn btn-primary px-4"
                    style={{
                      backgroundColor: '#2874F0',
                      borderColor: '#2874F0',
                      borderRadius: '8px',
                      fontWeight: 600,
                    }}
                  >
                    Browse Products
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {/* Success Dialog */}
      <Dialog open={dialogOpen} onClose={handleContinue} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center', backgroundColor: '#1976d20f', color: '#1976d2' }}>
          <CheckCircleOutlineIcon />
          Product added to cart
        </DialogTitle>
        <DialogContent>
          {addedItem ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, padding: '15px 0px 15px 0px' }}>
              <img
                src={`${FILE_HOST}/uploads/${addedItem.image}`}
                alt={addedItem.name}
                width={56}
                height={56}
                style={{ borderRadius: 8, objectFit: 'cover' }}
                onError={(e) => { e.currentTarget.src = '/no-image.png'; }}
              />
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                  {addedItem.name}
                </Typography>
                <Typography variant="body2">₹ {addedItem.newPrice}</Typography>
              </Box>
            </Box>
          ) : (
            <Typography variant="body2">Item has been added to your cart.</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleContinue} variant="outlined">Continue shopping</Button>
          <Button onClick={handleGoToCart} variant="contained">Go to cart</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default Wishlist;
