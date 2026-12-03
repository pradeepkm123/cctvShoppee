import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './Orders.css';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import TrackingPopup from '../Components/Trackingpopup';
import ChatModal from '../Components/ChatModal';
import html2pdf from 'html2pdf.js';
import cctvshop from '../assets/img/cctv_logo.png';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { initiateRazorpayPayment } from '../utils/payment';

const API_BASE = process.env.REACT_APP_API_BASE
    ? `${process.env.REACT_APP_API_BASE}/api`
    : 'https://cctvshoppee.onrender.com/api';

function OrderDetails() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [timelineData, setTimelineData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showTrackingPopup, setShowTrackingPopup] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [showReturnDialog, setShowReturnDialog] = useState(false);
    const [showChatDialog, setShowChatDialog] = useState(false);
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);

    // Cancel order states
    const [cancelReason, setCancelReason] = useState('');
    const [otherReason, setOtherReason] = useState('');
    const [additionalComments, setAdditionalComments] = useState('');

    // Return order states
    const [returnReason, setReturnReason] = useState('');
    const [issueDescription, setIssueDescription] = useState('');
    const [returnImages, setReturnImages] = useState([]);
    const [refundChoice, setRefundChoice] = useState('refund');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [refundInfo, setRefundInfo] = useState(null);
    const [refundLoading, setRefundLoading] = useState(false);

    // Refund Bank Account Details states
    const [bankAccountHolder, setBankAccountHolder] = useState('');
    const [bankAccountNumber, setBankAccountNumber] = useState('');
    const [confirmBankAccountNumber, setConfirmBankAccountNumber] = useState('');
    const [ifscCode, setIfscCode] = useState('');
    const [bankName, setBankName] = useState('');

    const storedUser = JSON.parse(localStorage.getItem('user'));
    const currentUserId = storedUser?._id;
    const currentUserRole = storedUser?.role || 'user';

    // Define the order of statuses for delivery flow
    const deliveryStatusOrder = [
        'Created',
        'Confirmed',
        'Allocated',
        'Packed',
        'Shipment Created',
        'Item Out to Delivery',
        'Delivered',
    ];

    // Cancel reasons
    const cancelReasons = [
        'Ordered by mistake',
        'Price is too high',
        'Found cheaper elsewhere',
        'Need has changed / no longer required',
        'Delivery is delayed',
        'Duplicate order',
        'Other'
    ];

    // Return reasons
    const returnReasons = [
        'Defective / Damaged item',
        'Product not working as expected',
        'Wrong item delivered',
        'Missing accessories',
        'Other'
    ];

    // Helper function to safely get nested values
    const getNestedValue = (obj, path, defaultValue = '') => {
        const keys = path.split('.');
        let result = obj;
        for (const key of keys) {
            if (!result || typeof result !== 'object') return defaultValue;
            result = result[key];
        }
        return result !== undefined ? result : defaultValue;
    };

    // Calculate if order is within 7 days for cancellation
    const isWithinCancellationPeriod = () => {
        if (!order?.createdAt) return false;
        const orderDate = new Date(order.createdAt);
        const currentDate = new Date();
        const diffTime = currentDate - orderDate;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays <= 7;
    };

    // Calculate if order is within 3 days for return
    const isWithinReturnPeriod = () => {
        if (!order?.createdAt) return false;
        const orderDate = new Date(order.createdAt);
        const currentDate = new Date();
        const diffTime = currentDate - orderDate;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays <= 3;
    };

    const fetchRefundStatus = async (silent = false) => {
        const token = localStorage.getItem('token');
        if (!token || !orderId) return;
        try {
            if (!silent) setRefundLoading(true);
            const res = await axios.get(`${API_BASE}/payments/refund-status/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.data?.success && res.data?.refund) {
                setRefundInfo(res.data.refund);
            }
        } catch (err) {
            console.warn('Could not fetch live refund status:', err.message);
        } finally {
            setRefundLoading(false);
        }
    };

    // Fetch order and timeline data
    useEffect(() => {
        const fetchOrderAndTimeline = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('No token found. Redirecting to login.');
                return;
            }
            try {
                const [orderResponse, timelineResponse] = await Promise.all([
                    axios.get(`https://cctvshoppee.onrender.com/api/orders/${orderId}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get(`https://cctvshoppee.onrender.com/api/orders/${orderId}/timeline`, {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);
                setOrder(orderResponse.data);
                setTimelineData(timelineResponse.data.timeline || []);
                if (String(orderResponse.data?.paymentStatus || '').toLowerCase() === 'refunded') {
                    fetchRefundStatus(true);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.response?.data?.message || 'Failed to fetch data');
                toast.error(error.response?.data?.message || 'Failed to fetch data');
            } finally {
                setIsLoading(false);
            }
        };
        fetchOrderAndTimeline();
    }, [orderId]);

    // Handle retry online payment via Razorpay
    const handleRetryPayment = () => {
        if (!order) return;
        initiateRazorpayPayment({
            orderId: order._id,
            customerDetails: {
                name: `${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}`.trim(),
                email: order.shippingAddress?.email,
                phone: order.shippingAddress?.phone,
            },
            onSuccess: () => {
                toast.success('Payment verified successfully!');
                window.location.reload();
            },
            onFailure: (err) => {
                toast.error('Payment failed. You can retry anytime.');
            },
        });
    };

    const validateAndGetBankDetails = () => {
        const holder = bankAccountHolder.trim();
        const acct = bankAccountNumber.trim();
        const confirmAcct = confirmBankAccountNumber.trim();
        const ifsc = ifscCode.trim().toUpperCase();

        if (!holder) {
            toast.error('Please enter Bank Account Holder Name');
            return null;
        }
        if (!acct || !/^\d{9,18}$/.test(acct)) {
            toast.error('Please enter a valid Bank Account Number (9–18 digits)');
            return null;
        }
        if (acct !== confirmAcct) {
            toast.error('Bank Account Number and Confirm Account Number do not match');
            return null;
        }
        if (!ifsc || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
            toast.error('Please enter a valid 11-character IFSC Code (e.g. SBIN0001234)');
            return null;
        }
        return {
            accountHolderName: holder,
            accountNumber: acct,
            ifscCode: ifsc,
            bankName: bankName.trim(),
        };
    };

    const resetBankDetails = () => {
        setBankAccountHolder('');
        setBankAccountNumber('');
        setConfirmBankAccountNumber('');
        setIfscCode('');
        setBankName('');
    };

    // Handle cancel order submission
    const handleCancelOrder = async () => {
        if (!cancelReason) {
            toast.error('Please select a reason for cancellation');
            return;
        }
        let refundBankDetails = null;
        if (order?.paymentStatus === 'Paid') {
            refundBankDetails = validateAndGetBankDetails();
            if (!refundBankDetails) return;
        }
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const cancelData = {
                reason: cancelReason,
                otherReason: cancelReason === 'Other' ? otherReason : '',
                additionalComments,
                ...(refundBankDetails ? { refundBankDetails } : {}),
            };
            const response = await axios.post(
                `${API_BASE}/orders/${orderId}/cancel`,
                cancelData,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setOrder(response.data.order);
            setShowCancelDialog(false);
            if (response.data?.refund?.refundId) {
                toast.success(`Order cancelled & Razorpay refund initiated (Ref: ${response.data.refund.refundId})`);
            } else {
                toast.success('Order cancelled successfully');
            }
            setCancelReason('');
            setOtherReason('');
            setAdditionalComments('');
            resetBankDetails();
            if (order?.paymentStatus === 'Paid') {
                fetchRefundStatus(true);
            }
        } catch (error) {
            console.error('Error cancelling order:', error);
            toast.error(error.response?.data?.message || 'Failed to cancel order');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle return order submission
    const handleReturnOrder = async () => {
        if (!returnReason || !issueDescription || returnImages.length === 0) {
            toast.error('Please fill all required fields and upload at least one image');
            return;
        }
        let refundBankDetails = null;
        if (refundChoice === 'refund') {
            refundBankDetails = validateAndGetBankDetails();
            if (!refundBankDetails) return;
        }
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('data', JSON.stringify({
                reason: returnReason,
                issueDescription,
                refundChoice,
                ...(refundBankDetails ? { refundBankDetails } : {}),
            }));
            returnImages.forEach((file) => {
                formData.append('images', file);
            });
            const response = await axios.post(
                `${API_BASE}/orders/${orderId}/return`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            setOrder(response.data.order);
            setShowReturnDialog(false);
            toast.success('Return request submitted successfully');
            setReturnReason('');
            setIssueDescription('');
            setReturnImages([]);
            setRefundChoice('refund');
            resetBankDetails();
        } catch (error) {
            console.error('Error submitting return:', error);
            toast.error(error.response?.data?.message || 'Failed to submit return request');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle image upload for return
    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        setReturnImages((prev) => [...prev, ...files]);
    };

    // Remove image from return
    const removeImage = (index) => {
        setReturnImages((prev) => prev.filter((_, i) => i !== index));
    };

    // Handle invoice preview and download
    const handleDownloadInvoice = () => {
        setShowInvoiceModal(true);
    };

    // Download invoice as PDF
    const downloadInvoicePDF = () => {
        const element = document.getElementById('invoice-modal-content');
        const opt = {
            margin: 10,
            filename: `invoice-${order._id}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        };
        html2pdf().from(element).set(opt).save();
    };

    // Deduplicate timeline data
    const deduplicateTimelineData = (data) => {
        return data.reduce((acc, current) => {
            const isDuplicate = acc.some(
                (item) =>
                    item.timestamp === current.timestamp &&
                    item.status === current.status &&
                    item.description === current.description
            );
            if (!isDuplicate) {
                acc.push(current);
            }
            return acc;
        }, []);
    };

    const uniqueTimelineData = deduplicateTimelineData(timelineData);

    // Get the current status from the order object
    const currentStatus = order?.status || 'Created';

    // Find the description and timestamp for a given status from timelineData
    const getStatusDetails = (status) => {
        const entry = uniqueTimelineData.find((item) => item.status === status);
        return {
            description: entry?.description || '',
            timestamp: entry?.timestamp ? new Date(entry.timestamp).toLocaleString() : null,
        };
    };

    // Helper: safely resolve product image URL
    const resolveImg = (img) => {
        if (!img) return 'https://via.placeholder.com/100?text=No+Image';
        if (img.startsWith('http')) return img;
        const cleaned = img.split('/').pop();
        return `https://cctvshoppee.onrender.com/uploads/${cleaned}`;
    };

    // Helper: nicely format price
    const fmt = (n) => {
        if (!n && n !== 0) return null;
        return Number(n).toLocaleString('en-IN');
    };

    // Get expected delivery date (7 days from order date)
    const getExpectedDelivery = () => {
        if (!order?.createdAt) return null;
        const d = new Date(order.createdAt);
        d.setDate(d.getDate() + 7);
        return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
    };

    // Compute current step index for timeline
    const currentStepIndex = deliveryStatusOrder.indexOf(currentStatus);

    // Check if order is delivered
    const isDelivered = currentStatus === 'Delivered';


    if (isLoading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ width: 48, height: 48, border: '4px solid #f0f0f0', borderTopColor: '#2874f0', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
                <p style={{ color: '#888' }}>Loading order details...</p>
            </div>
        </div>
    );
    if (error) return <div style={{ padding: 32, textAlign: 'center', color: '#e53935' }}>Error: {error}</div>;
    if (!order) return <div style={{ padding: 32, textAlign: 'center' }}>No order found.</div>;

    return (
        <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <ToastContainer position="bottom-right" autoClose={2500} />
            <main style={{ flex: 1, paddingBottom: '48px' }}>
                <div className="container" style={{ maxWidth: '1320px', paddingTop: '20px' }}>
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
                            flexWrap: 'wrap',
                        }}
                    >
                        <Link to="/" style={{ color: '#64748B', textDecoration: 'none' }}>Home</Link>
                        <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
                        <Link to="/account" style={{ color: '#64748B', textDecoration: 'none' }}>My Account</Link>
                        <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
                        <Link to="/orders" style={{ color: '#64748B', textDecoration: 'none' }}>My Orders</Link>
                        <i className="las la-angle-right" style={{ fontSize: '11px' }}></i>
                        <span style={{ color: '#0F172A', fontWeight: 600 }}>#{String(order._id || '').slice(-8).toUpperCase()}</span>
                    </nav>

                    {/* Top Order Summary Header Card */}
                    <div
                        style={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '12px',
                            padding: '16px 22px',
                            marginBottom: '20px',
                            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                        }}
                    >
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                <h1 style={{ margin: 0, fontSize: '19px', fontWeight: 700, color: '#0F172A' }}>
                                    Order #{String(order._id || '').slice(-8).toUpperCase()}
                                </h1>
                                <span
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        padding: '3px 10px',
                                        borderRadius: '999px',
                                        backgroundColor:
                                            currentStatus === 'Cancelled'
                                                ? '#FEE2E2'
                                                : currentStatus === 'Delivered'
                                                    ? '#DCFCE7'
                                                    : '#DBEAFE',
                                        color:
                                            currentStatus === 'Cancelled'
                                                ? '#B91C1C'
                                                : currentStatus === 'Delivered'
                                                    ? '#15803D'
                                                    : '#1D4ED8',
                                    }}
                                >
                                    {currentStatus}
                                </span>
                                <span
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        padding: '3px 10px',
                                        borderRadius: '999px',
                                        backgroundColor:
                                            order.paymentStatus === 'Paid'
                                                ? '#DCFCE7'
                                                : order.paymentStatus === 'Refunded'
                                                    ? '#E0E7FF'
                                                    : order.paymentStatus === 'Failed'
                                                        ? '#FEE2E2'
                                                        : '#FEF3C7',
                                        color:
                                            order.paymentStatus === 'Paid'
                                                ? '#15803D'
                                                : order.paymentStatus === 'Refunded'
                                                    ? '#4338CA'
                                                    : order.paymentStatus === 'Failed'
                                                        ? '#B91C1C'
                                                        : '#B45309',
                                    }}
                                >
                                    Payment: {order.paymentStatus || 'Pending'}
                                </span>
                            </div>
                            <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '4px' }}>
                                Placed on {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                                <span style={{ margin: '0 8px' }}>•</span>
                                Full ID: <span style={{ fontFamily: 'monospace' }}>{order._id}</span>
                            </div>
                        </div>

                        <Link
                            to="/orders"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '8px 14px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: '#FFFFFF',
                                color: '#334155',
                                fontSize: '13px',
                                fontWeight: 600,
                                textDecoration: 'none',
                            }}
                        >
                            <i className="las la-arrow-left"></i>
                            Back to My Orders
                        </Link>
                    </div>

                    <div className="row g-4">
                        {/* Left Column: Product + Timeline */}
                        <div className="col-lg-8">
                            {order.items.map((item, index) => (
                                <div
                                    key={index}
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '12px',
                                        padding: '20px 22px',
                                        marginBottom: '16px',
                                        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                                    }}
                                >
                                    {/* Expected Delivery / Status Banner */}
                                    {currentStatus !== 'Cancelled' && currentStatus !== 'Delivered' && (
                                        <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '8px', padding: '10px 14px', marginBottom: '18px', fontSize: '13.5px', color: '#1D4ED8', fontWeight: 500 }}>
                                            📦 Expected Delivery by <strong>{getExpectedDelivery()}</strong>
                                        </div>
                                    )}
                                    {currentStatus === 'Cancelled' && (
                                        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '10px 14px', marginBottom: '18px', fontSize: '13.5px', color: '#B91C1C', fontWeight: 500 }}>
                                            ❌ This order has been <strong>Cancelled</strong>
                                        </div>
                                    )}
                                    {currentStatus === 'Delivered' && (
                                        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '8px', padding: '10px 14px', marginBottom: '18px', fontSize: '13.5px', color: '#15803D', fontWeight: 500 }}>
                                            ✅ This order has been <strong>Delivered</strong>
                                        </div>
                                    )}
                                    <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
                                        <div style={{ flex: 1, minWidth: '220px' }}>
                                            <h6 className="mb-2" style={{ fontSize: '15.5px', fontWeight: 700, color: '#0F172A', lineHeight: 1.4 }}>
                                                {item.productId?.name || item.name || 'Product Name'}
                                            </h6>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12.5px', color: '#64748B', marginBottom: '10px' }}>
                                                <span>Color: <strong style={{ color: '#0F172A' }}>{item.color || 'Black'}</strong></span>
                                                <span>Qty: <strong style={{ color: '#0F172A' }}>{item.quantity || 1}</strong></span>
                                                <span>Sold by: <strong style={{ color: '#2874F0' }}>{item.seller || 'CCTV Shoppee'}</strong></span>
                                            </div>
                                            <div style={{ fontWeight: 800, fontSize: '20px', color: '#0F172A' }}>
                                                ₹{fmt(item.price) || '0'}
                                            </div>
                                        </div>
                                        <div
                                            style={{
                                                width: '110px',
                                                height: '110px',
                                                borderRadius: '10px',
                                                backgroundColor: '#F8FAFC',
                                                border: '1px solid #F1F5F9',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '8px',
                                                flexShrink: 0,
                                            }}
                                        >
                                            <img
                                                src={resolveImg(item.productId?.image)}
                                                alt={item.productId?.name || item.name || 'Product'}
                                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/100?text=No+Image'; }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {/* Timeline Card */}
                            <div
                                style={{
                                    backgroundColor: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '12px',
                                    padding: '22px',
                                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                                }}
                            >
                                <h6 style={{ fontWeight: 700, marginBottom: 22, fontSize: '15.5px', color: '#0F172A' }}>Order Status</h6>
                            {order.status === 'Cancelled' ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0' }}>
                                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <i className="las la-times-circle" style={{ fontSize: 22, color: '#c62828' }}></i>
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, color: '#c62828', fontSize: 15 }}>Order Cancelled</div>
                                        {order.cancellation?.reason && <small style={{ color: '#888' }}>Reason: {order.cancellation.reason}</small>}
                                        <small style={{ color: '#888', display: 'block' }}>{order.cancellation?.cancelledAt ? new Date(order.cancellation.cancelledAt).toLocaleString() : ''}</small>
                                    </div>
                                </div>
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    {deliveryStatusOrder.map((status, index) => {
                                        const isCompleted = index <= currentStepIndex;
                                        const isCurrent = status === currentStatus;
                                        const { description, timestamp } = getStatusDetails(status);
                                        return (
                                            <div key={index} style={{ display: 'flex', gap: 16, position: 'relative', paddingBottom: index < deliveryStatusOrder.length - 1 ? 28 : 0 }}>
                                                {/* Vertical connector line */}
                                                {index < deliveryStatusOrder.length - 1 && (
                                                    <div
                                                        className={isCompleted ? 'timeline-line-done' : 'timeline-line-pending'}
                                                        style={{
                                                            position: 'absolute',
                                                            left: 21,
                                                            top: 44,
                                                            width: 3,
                                                            height: 'calc(100% - 16px)',
                                                            zIndex: 0,
                                                        }}
                                                    />
                                                )}
                                                {/* Circle icon */}
                                                <div
                                                    className={isCurrent ? 'timeline-circle-active' : ''}
                                                    style={{
                                                        width: 44,
                                                        height: 44,
                                                        borderRadius: '50%',
                                                        background: isCurrent ? '#26a541' : (isCompleted ? '#e8f5e9' : '#f5f5f5'),
                                                        border: `2px solid ${isCompleted ? '#26a541' : '#e0e0e0'}`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        flexShrink: 0,
                                                        position: 'relative',
                                                        zIndex: 1,
                                                        transition: 'all 0.3s ease',
                                                    }}
                                                >
                                                    <i className={`las ${isCompleted ? 'la-check' : 'la-clock'}`}
                                                        style={{ fontSize: 18, color: isCompleted ? (isCurrent ? '#fff' : '#26a541') : '#bbb' }}
                                                    />
                                                </div>
                                                {/* Text */}
                                                <div style={{ paddingTop: 8 }}>
                                                    <div style={{ fontWeight: isCurrent ? 700 : 500, color: isCurrent ? '#26a541' : (isCompleted ? '#212529' : '#aaa'), fontSize: 14 }}>{status}</div>
                                                    {isCurrent && description && <small style={{ color: '#555', display: 'block', marginTop: 2 }}>{description}</small>}
                                                    {isCurrent && timestamp && <small style={{ color: '#999', display: 'block' }}>{timestamp}</small>}
                                                    {!isCurrent && timestamp && <small style={{ color: '#aaa', display: 'block' }}>{timestamp}</small>}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Flipkart-style Refund Status Tracker */}
                        {(order.paymentStatus === 'Refunded' || refundInfo?.hasRefund) && (() => {
                            const isCredited =
                                refundInfo?.razorpayRefundStatus === 'processed' ||
                                refundInfo?.refundStatus === 'PROCESSED';
                            const isFailed =
                                refundInfo?.razorpayRefundStatus === 'failed' ||
                                refundInfo?.refundStatus === 'FAILED';
                            const refundAmt = refundInfo?.amount ?? order.totalAmount;
                            const methodLabel = refundInfo?.method || order.paymentMethod || 'Original Payment Method';
                            const timelineText =
                                refundInfo?.estimatedTimeline ||
                                (String(methodLabel).toUpperCase().includes('UPI')
                                    ? '1–2 business days (usually within a few hours)'
                                    : '5–7 business days (excluding bank holidays)');

                            return (
                                <div className="delivery-card p-4 mt-4" style={{ borderLeft: `4px solid ${isFailed ? '#dc2626' : isCredited ? '#26a541' : '#f59e0b'}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <h6 style={{ fontWeight: 700, margin: 0, fontSize: 15 }}>Refund Status</h6>
                                            <span style={{
                                                fontSize: 11.5,
                                                fontWeight: 700,
                                                padding: '3px 10px',
                                                borderRadius: 999,
                                                backgroundColor: isFailed ? '#fee2e2' : isCredited ? '#dcfce7' : '#fef3c7',
                                                color: isFailed ? '#dc2626' : isCredited ? '#16a34a' : '#b45309',
                                            }}>
                                                {isFailed ? 'Refund Failed' : isCredited ? 'Refund Completed' : 'Processing with Bank'}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => fetchRefundStatus(false)}
                                            disabled={refundLoading}
                                            style={{
                                                border: '1px solid #d1d5db',
                                                backgroundColor: '#fff',
                                                color: '#2874F0',
                                                fontSize: 12,
                                                fontWeight: 600,
                                                padding: '5px 12px',
                                                borderRadius: 6,
                                                cursor: refundLoading ? 'not-allowed' : 'pointer',
                                            }}
                                        >
                                            <i className="las la-sync me-1"></i>
                                            {refundLoading ? 'Checking...' : 'Check Live Status'}
                                        </button>
                                    </div>

                                    {/* Summary Box */}
                                    <div style={{
                                        backgroundColor: isCredited ? '#f0fdf4' : '#fffbeb',
                                        border: `1px solid ${isCredited ? '#bbf7d0' : '#fde68a'}`,
                                        borderRadius: 8,
                                        padding: '12px 14px',
                                        marginBottom: 20,
                                        fontSize: 13,
                                        color: '#1f2937',
                                    }}>
                                        <div style={{ fontWeight: 700, marginBottom: 4 }}>
                                            ₹{fmt(refundAmt)} {isCredited ? 'has been refunded' : 'refund is in progress'} to your {refundInfo?.destination || `Original ${methodLabel} / Bank Account`}
                                        </div>
                                        <div style={{ color: '#4b5563', fontSize: 12.5 }}>
                                            <strong>Estimated Credit Time:</strong> {timelineText}
                                        </div>
                                        {(refundInfo?.refundId || refundInfo?.rrn) && (
                                            <div style={{ color: '#4b5563', fontSize: 12, marginTop: 4 }}>
                                                {refundInfo.refundId && <span className="me-3"><strong>Refund ID:</strong> {refundInfo.refundId}</span>}
                                                {refundInfo.rrn && <span><strong>Bank Ref (RRN/ARN):</strong> {refundInfo.rrn}</span>}
                                            </div>
                                        )}
                                        {order.refundBankDetails?.accountNumber && (
                                            <div style={{ color: '#4b5563', fontSize: 12, marginTop: 4 }}>
                                                <strong>Bank A/C:</strong> ••••{String(order.refundBankDetails.accountNumber).slice(-4)}
                                                {' · '}<strong>IFSC:</strong> {order.refundBankDetails.ifscCode}
                                                {order.refundBankDetails.accountHolderName && ` (${order.refundBankDetails.accountHolderName})`}
                                            </div>
                                        )}
                                    </div>

                                    {/* 3-Step Flipkart-style Refund Timeline */}
                                    <div style={{ position: 'relative' }}>
                                        {[
                                            {
                                                title: 'Refund Initiated',
                                                desc: `₹${fmt(refundAmt)} refund initiated to your ${methodLabel} account via Razorpay.`,
                                                time: refundInfo?.initiatedAt ? new Date(refundInfo.initiatedAt).toLocaleString() : '',
                                                done: true,
                                            },
                                            {
                                                title: 'Processing with Bank / Razorpay',
                                                desc: `Bank settlement typically takes ${timelineText}.`,
                                                time: isCredited ? 'Completed' : 'In progress',
                                                done: isCredited,
                                                active: !isCredited && !isFailed,
                                            },
                                            {
                                                title: isFailed ? 'Refund Failed' : 'Refund Credited to Bank Account',
                                                desc: isFailed
                                                    ? 'Bank could not process this refund. Please contact support.'
                                                    : isCredited
                                                        ? `Amount credited by Razorpay. Check your bank/card statement${refundInfo?.rrn ? ` (Ref: ${refundInfo.rrn})` : ''}.`
                                                        : 'You will receive the amount in your bank/source account once your bank settles it.',
                                                time: refundInfo?.processedAt ? new Date(refundInfo.processedAt).toLocaleString() : '',
                                                done: isCredited,
                                                failed: isFailed,
                                            },
                                        ].map((step, idx, arr) => (
                                            <div key={idx} style={{ display: 'flex', gap: 14, position: 'relative', paddingBottom: idx < arr.length - 1 ? 22 : 0 }}>
                                                {idx < arr.length - 1 && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        left: 14,
                                                        top: 30,
                                                        width: 2,
                                                        height: 'calc(100% - 14px)',
                                                        backgroundColor: step.done ? '#26a541' : '#e5e7eb',
                                                    }} />
                                                )}
                                                <div style={{
                                                    width: 30,
                                                    height: 30,
                                                    borderRadius: '50%',
                                                    backgroundColor: step.failed ? '#fee2e2' : step.done ? '#dcfce7' : step.active ? '#fef3c7' : '#f3f4f6',
                                                    border: `2px solid ${step.failed ? '#dc2626' : step.done ? '#26a541' : step.active ? '#f59e0b' : '#d1d5db'}`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0,
                                                    zIndex: 1,
                                                }}>
                                                    <i
                                                        className={`las ${step.failed ? 'la-times' : step.done ? 'la-check' : 'la-clock'}`}
                                                        style={{ fontSize: 14, color: step.failed ? '#dc2626' : step.done ? '#16a34a' : step.active ? '#d97706' : '#9ca3af' }}
                                                    />
                                                </div>
                                                <div style={{ paddingTop: 2 }}>
                                                    <div style={{ fontWeight: 600, fontSize: 13.5, color: step.failed ? '#dc2626' : step.done ? '#111827' : '#6b7280' }}>
                                                        {step.title}
                                                    </div>
                                                    <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>{step.desc}</div>
                                                    {step.time && <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>{step.time}</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Right Column: Delivery + Price Details */}
                    <div className="col-lg-4">
                        <div
                            style={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #E2E8F0',
                                borderRadius: '12px',
                                padding: '22px',
                                marginBottom: '16px',
                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                            }}
                        >
                            <h6 style={{ fontWeight: 700, marginBottom: 16, fontSize: '15.5px', color: '#0F172A' }}>Delivery details</h6>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
                                <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2874F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <i className="las la-map-marker-alt" style={{ fontSize: 17 }}></i>
                                </div>
                                <div>
                                    <small style={{ color: '#64748B', display: 'block', marginBottom: 2, fontWeight: 600 }}>Shipping Address</small>
                                    <small style={{ color: '#0F172A', lineHeight: 1.5 }}>
                                        {getNestedValue(order, 'shippingAddress.street', '')}{
                                            getNestedValue(order, 'shippingAddress.city', '') && `, ${getNestedValue(order, 'shippingAddress.city', '')}`}{
                                            getNestedValue(order, 'shippingAddress.state', '') && `, ${getNestedValue(order, 'shippingAddress.state', '')}`}{
                                            getNestedValue(order, 'shippingAddress.postcode', '') && ` - ${getNestedValue(order, 'shippingAddress.postcode', '')}`}
                                    </small>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 8 }}>
                                <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#EFF6FF', color: '#2874F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <i className="las la-user" style={{ fontSize: 17 }}></i>
                                </div>
                                <div>
                                    <small style={{ color: '#0F172A', fontWeight: 600 }}>
                                        {getNestedValue(order, 'shippingAddress.firstName', '')}{' '}
                                        {getNestedValue(order, 'shippingAddress.lastName', '')}
                                    </small>
                                    <br />
                                    <small style={{ color: '#64748B' }}>{getNestedValue(order, 'shippingAddress.phone', '')}</small>
                                </div>
                            </div>
                            <hr style={{ margin: '18px 0', borderColor: '#E2E8F0' }} />
                            <h6 style={{ fontWeight: 700, marginBottom: 14, fontSize: '15.5px', color: '#0F172A' }}>Price Details</h6>
                            {fmt(order.listPrice) && (
                                <div className="price-row">
                                    <span className="price-label">List price</span>
                                    <span className="price-value">₹{fmt(order.listPrice)}</span>
                                </div>
                            )}
                            {fmt(order.sellingPrice) && (
                                <div className="price-row">
                                    <span className="price-label">Selling price</span>
                                    <span className="price-value">₹{fmt(order.sellingPrice)}</span>
                                </div>
                            )}
                            {fmt(order.extraDiscount) && (
                                <div className="price-row">
                                    <span className="price-label">Extra Discount</span>
                                    <span className="price-value" style={{ color: '#388e3c' }}>- ₹{fmt(order.extraDiscount)}</span>
                                </div>
                            )}
                            {fmt(order.paymentHandlingFee) && (
                                <div className="price-row">
                                    <span className="price-label">Payment Handling Fee</span>
                                    <span className="price-value">₹{fmt(order.paymentHandlingFee)}</span>
                                </div>
                            )}
                            {fmt(order.protectPromiseFee) && (
                                <div className="price-row">
                                    <span className="price-label">Protect Promise Fee</span>
                                    <span className="price-value">₹{fmt(order.protectPromiseFee)}</span>
                                </div>
                            )}
                            <div className="price-row total-amount" style={{ borderTop: '1px solid #e0e0e0', paddingTop: 12, marginTop: 8 }}>
                                <span style={{ fontWeight: 700 }}>Total Amount</span>
                                <span style={{ fontWeight: 700, fontSize: 16 }}>₹{fmt(order.totalAmount)}</span>
                            </div>
                            <div style={{
                                marginTop: 12,
                                padding: '8px 12px',
                                background: order.paymentStatus === 'Paid' ? '#f0fff4' : order.paymentStatus === 'Refunded' ? '#eef2ff' : '#fff9e6',
                                borderRadius: 6,
                                border: order.paymentStatus === 'Paid' ? '1px solid #bbf7d0' : order.paymentStatus === 'Refunded' ? '1px solid #c7d2fe' : '1px solid #fef08a'
                            }}>
                                <small style={{ color: order.paymentStatus === 'Paid' ? '#2e7d32' : order.paymentStatus === 'Refunded' ? '#4338ca' : '#854d0e', fontWeight: 600 }}>
                                    {order.paymentStatus === 'Paid' || order.paymentStatus === 'Refunded' ? '✔' : '⏳'} {order.paymentMethod === 'ONLINE' || order.paymentMethod === 'Card' ? 'Online' : order.paymentMethod || 'Online'}: ₹{fmt(order.totalAmount)} ({order.paymentStatus || 'Pending'})
                                </small>
                            </div>
                            {order.paymentStatus !== 'Paid' && currentStatus !== 'Cancelled' && (
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        className="btn btn-primary w-100 fw-bold py-2 d-flex align-items-center justify-content-center"
                                        style={{ backgroundColor: '#2874F0', borderColor: '#2874F0', borderRadius: 8, padding: '12px' }}
                                        onClick={handleRetryPayment}
                                    >
                                        <i className="las la-lock me-2 fs-5"></i>
                                        Pay ₹{fmt(order.totalAmount)} Securely Online
                                    </button>
                                </div>
                            )}
                            {isDelivered && (
                                <div className="mt-4 pt-3 border-top">
                                    <button
                                        className="btn btn-success w-100 d-flex align-items-center justify-content-center"
                                        onClick={handleDownloadInvoice}
                                    >
                                        <i className="las la-download me-2"></i>
                                        Download Invoice
                                    </button>
                                </div>
                            )}
                        </div>
                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                            {currentStatus !== 'Delivered' &&
                                currentStatus !== 'Cancelled' &&
                                currentStatus !== 'Return Requested' &&
                                isWithinCancellationPeriod() && (
                                    <button
                                        className="btn btn-light flex-fill d-flex align-items-center justify-content-center"
                                        style={{ backgroundColor: '#FFFFFF', border: '1px solid #FECACA', color: '#DC2626', borderRadius: '10px', fontWeight: 600, fontSize: 13, padding: '10px 14px', boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)' }}
                                        onClick={() => setShowCancelDialog(true)}
                                    >
                                        <i className="las la-times-circle me-2" style={{ fontSize: 16 }}></i>
                                        Cancel Order
                                    </button>
                                )}
                            {currentStatus === 'Delivered' && isWithinReturnPeriod() && (
                                <button
                                    className="btn btn-light flex-fill d-flex align-items-center justify-content-center"
                                    style={{ backgroundColor: '#FFFFFF', border: '1px solid #FDE68A', color: '#D97706', borderRadius: '10px', fontWeight: 600, fontSize: 13, padding: '10px 14px', boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)' }}
                                    onClick={() => setShowReturnDialog(true)}
                                >
                                    <i className="las la-sync me-2" style={{ fontSize: 16 }}></i>
                                    Return / Exchange
                                </button>
                            )}
                            <button
                                className="btn btn-light flex-fill d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: '#FFFFFF', border: '1px solid #BFDBFE', color: '#2874F0', borderRadius: '10px', fontWeight: 600, fontSize: 13, padding: '10px 14px', boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)' }}
                                onClick={() => setShowChatDialog(true)}
                            >
                                <i className="las la-comments me-2" style={{ fontSize: 16 }}></i>
                                Chat with Us
                            </button>
                        </div>
                    </div>
                </div>
                </div>
            </main>

            {/* Invoice Modal */}
            {showInvoiceModal && (
                <div className="modal-overlay">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-body">
                                <div
                                    id="invoice-modal-content"
                                    style={{
                                        fontFamily: 'Arial, sans-serif',
                                        color: '#000',
                                        padding: '40px',
                                        maxWidth: '800px',
                                        margin: '0 auto',
                                        backgroundColor: '#fff',
                                    }}
                                >
                                    {/* Header */}
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            marginBottom: '30px',
                                        }}
                                    >
                                        <div>
                                            <h1 style={{ fontSize: '28px', marginBottom: '20px' }}>Invoice</h1>
                                            <p style={{ margin: '4px 0' }}>
                                                <strong>Invoice number</strong> &nbsp; {order._id}
                                            </p>
                                            <p style={{ margin: '4px 0' }}>
                                                <strong>Date of issue</strong> &nbsp;
                                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                            </p>
                                            <p style={{ margin: '4px 0' }}>
                                                <strong>Date due</strong> &nbsp;
                                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                            </p>
                                        </div>
                                        <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
                                            <img src={cctvshop} alt="CCTV Shop Logo" width="300" />
                                        </div>
                                    </div>
                                    {/* Address Section */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                                        <div style={{ width: '48%' }}>
                                            <p style={{ fontWeight: 'bold' }}>From,</p>
                                            <p>CCTV SHOPPEE</p>
                                            <p>173, New Military Road, Kannigapuram</p>
                                            <p>TNHB MIG V Block, Avadi, Tamil Nadu - 600054</p>
                                            <p>Phone: +91 7418667333</p>
                                            <p>cctvshoppee@gmail.com</p>
                                            <p>IN GST 9921USA29044OSI</p>
                                        </div>
                                        <div style={{ width: '48%' }}>
                                            <p style={{ fontWeight: 'bold' }}>Bill to</p>
                                            <p>{order.userId?.name}</p>
                                            <p>{order.shippingAddress?.street}</p>
                                            <p>
                                                {order.shippingAddress?.city} {order.shippingAddress?.postcode}
                                            </p>
                                            <p>{order.shippingAddress?.state}</p>
                                            <p>{order.shippingAddress?.country}</p>
                                            <p>{order.userId?.email}</p>
                                        </div>
                                    </div>
                                    {/* Items Table */}
                                    <table
                                        style={{
                                            width: '100%',
                                            borderCollapse: 'collapse',
                                            marginBottom: '30px',
                                            borderTop: '1px solid #ccc',
                                        }}
                                    >
                                        <thead>
                                            <tr>
                                                <th style={{ textAlign: 'center', padding: '10px 0', borderBottom: '1px solid #ccc' }}>
                                                    Description
                                                </th>
                                                <th style={{ textAlign: 'right', padding: '10px 0', borderBottom: '1px solid #ccc' }}>Qty</th>
                                                <th style={{ textAlign: 'right', padding: '10px 0', borderBottom: '1px solid #ccc' }}>
                                                    Unit price
                                                </th>
                                                <th style={{ textAlign: 'right', padding: '10px 0', borderBottom: '1px solid #ccc' }}>Tax</th>
                                                <th style={{ textAlign: 'right', padding: '10px 0', borderBottom: '1px solid #ccc' }}>
                                                    Amount
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {order.items.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ padding: '10px 0', borderBottom: '1px dotted #ccc' }}>
                                                        {item.productId?.name || item.name}
                                                        <br />
                                                        <span style={{ fontSize: '13px', color: '#555' }}>
                                                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })}{' '}
                                                            –{' '}
                                                            {new Date(
                                                                new Date(order.createdAt).setMonth(new Date(order.createdAt).getMonth() + 1)
                                                            ).toLocaleDateString('en-IN', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            })}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'right', borderBottom: '1px dotted #ccc' }}>{item.quantity}</td>
                                                    <td style={{ textAlign: 'right', borderBottom: '1px dotted #ccc' }}>
                                                        ₹{item.price.toLocaleString('en-IN')}
                                                    </td>
                                                    <td style={{ textAlign: 'right', borderBottom: '1px dotted #ccc' }}>18%</td>
                                                    <td style={{ textAlign: 'right', borderBottom: '1px dotted #ccc' }}>
                                                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {/* Totals Section */}
                                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                        <table style={{ width: '50%', borderCollapse: 'collapse' }}>
                                            <tbody>
                                                <tr>
                                                    <td style={{ textAlign: 'left', padding: '5px 0' }}>Subtotal</td>
                                                    <td style={{ textAlign: 'right', padding: '5px 0' }}>
                                                        ₹{(order.totalAmount / 1.18).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{ textAlign: 'left', padding: '5px 0' }}>Total excluding tax</td>
                                                    <td style={{ textAlign: 'right', padding: '5px 0' }}>
                                                        ₹{(order.totalAmount / 1.18).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{ textAlign: 'left', padding: '5px 0' }}>
                                                        IGST - India (18% on ₹
                                                        {(order.totalAmount / 1.18).toLocaleString('en-IN', { maximumFractionDigits: 2 })})
                                                    </td>
                                                    <td style={{ textAlign: 'right', padding: '5px 0' }}>
                                                        ₹{(order.totalAmount - order.totalAmount / 1.18).toLocaleString('en-IN', {
                                                            maximumFractionDigits: 2,
                                                        })}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{ textAlign: 'left', padding: '5px 0' }}>Total</td>
                                                    <td style={{ textAlign: 'right', padding: '5px 0' }}>
                                                        ₹{order.totalAmount.toLocaleString('en-IN')}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td style={{ textAlign: 'left', padding: '5px 0', fontWeight: 'bold' }}>Amount due</td>
                                                    <td style={{ textAlign: 'right', padding: '5px 0', fontWeight: 'bold' }}>
                                                        ₹{order.totalAmount.toLocaleString('en-IN')}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    {/* Footer */}
                                    <div style={{ marginTop: '50px', fontSize: '12px', color: '#777', textAlign: 'right' }}>
                                        Page 1 of 1
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowInvoiceModal(false)}>
                                    Close
                                </button>
                                <button type="button" className="btn btn-primary" onClick={downloadInvoicePDF}>
                                    Download PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )
            }

            {/* Cancel Order Dialog */}
            {
                showCancelDialog && (
                    <div className="modal-overlay">
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Cancel Order</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowCancelDialog(false)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Reason for Cancellation *</label>
                                        <select
                                            className="form-select"
                                            value={cancelReason}
                                            onChange={(e) => setCancelReason(e.target.value)}
                                        >
                                            <option value="">Select a reason</option>
                                            {cancelReasons.map((reason, index) => (
                                                <option key={index} value={reason}>
                                                    {reason}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {cancelReason === 'Other' && (
                                        <div className="mb-3">
                                            <label className="form-label">Please specify</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={otherReason}
                                                onChange={(e) => setOtherReason(e.target.value)}
                                                placeholder="Enter your reason"
                                            />
                                        </div>
                                    )}
                                    <div className="mb-3">
                                        <label className="form-label">Additional Comments (Optional)</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={additionalComments}
                                            onChange={(e) => setAdditionalComments(e.target.value)}
                                            placeholder="Any additional comments..."
                                        />
                                    </div>
                                    {order.paymentStatus === 'Paid' && (
                                        <div className="p-3 rounded border bg-light mt-3">
                                            <h6 className="fw-bold mb-2" style={{ fontSize: 14 }}>
                                                Bank Account Details for Refund Credit
                                            </h6>
                                            <p className="text-muted mb-3" style={{ fontSize: 12 }}>
                                                Enter your bank account details where the refund amount of ₹{fmt(order.totalAmount)} should be credited.
                                            </p>
                                            <div className="mb-2">
                                                <label className="form-label" style={{ fontSize: 13 }}>Account Holder Name *</label>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    value={bankAccountHolder}
                                                    onChange={(e) => setBankAccountHolder(e.target.value)}
                                                    placeholder="Name as per bank passbook"
                                                />
                                            </div>
                                            <div className="row g-2 mb-2">
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Bank Account Number *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={bankAccountNumber}
                                                        onChange={(e) => setBankAccountNumber(e.target.value.replace(/\D/g, ''))}
                                                        placeholder="Enter account number"
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Confirm Account Number *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={confirmBankAccountNumber}
                                                        onChange={(e) => setConfirmBankAccountNumber(e.target.value.replace(/\D/g, ''))}
                                                        placeholder="Re-enter account number"
                                                    />
                                                </div>
                                            </div>
                                            <div className="row g-2">
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>IFSC Code *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={ifscCode}
                                                        maxLength={11}
                                                        onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                                                        placeholder="e.g. SBIN0001234"
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Bank Name (Optional)</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={bankName}
                                                        onChange={(e) => setBankName(e.target.value)}
                                                        placeholder="e.g. State Bank of India"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowCancelDialog(false)}>
                                        Close
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={handleCancelOrder}
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Return Order Dialog */}
            {
                showReturnDialog && (
                    <div className="modal-overlay">
                        <div className="modal-dialog modal-lg">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Return Order</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowReturnDialog(false)}></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Reason for Return *</label>
                                        <select
                                            className="form-select"
                                            value={returnReason}
                                            onChange={(e) => setReturnReason(e.target.value)}
                                        >
                                            <option value="">Select a reason</option>
                                            {returnReasons.map((reason, index) => (
                                                <option key={index} value={reason}>
                                                    {reason}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Describe the Issue *</label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={issueDescription}
                                            onChange={(e) => setIssueDescription(e.target.value)}
                                            placeholder="Please describe the issue in detail..."
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Upload Images or Videos *</label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            multiple
                                            accept="image/*,video/*"
                                            onChange={handleImageUpload}
                                        />
                                        <div className="form-text">Upload clear images or videos showing the issue</div>
                                        {returnImages.length > 0 && (
                                            <div className="mt-2">
                                                <h6>Uploaded Files:</h6>
                                                {returnImages.map((file, index) => (
                                                    <div key={index} className="d-flex align-items-center justify-content-between mb-1">
                                                        <span>{file.name}</span>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => removeImage(index)}
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Refund / Replacement Choice *</label>
                                        <div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="refundChoice"
                                                    value="refund"
                                                    checked={refundChoice === 'refund'}
                                                    onChange={(e) => setRefundChoice(e.target.value)}
                                                />
                                                <label className="form-check-label">Refund</label>
                                            </div>
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="radio"
                                                    name="refundChoice"
                                                    value="replacement"
                                                    checked={refundChoice === 'replacement'}
                                                    onChange={(e) => setRefundChoice(e.target.value)}
                                                />
                                                <label className="form-check-label">Replacement</label>
                                            </div>
                                        </div>
                                    </div>
                                    {refundChoice === 'refund' && (
                                        <div className="p-3 rounded border bg-light mt-2">
                                            <h6 className="fw-bold mb-2" style={{ fontSize: 14 }}>
                                                Bank Account Details for Refund Credit
                                            </h6>
                                            <p className="text-muted mb-3" style={{ fontSize: 12 }}>
                                                Enter your bank account details to receive the refund amount of ₹{fmt(order.totalAmount)}.
                                            </p>
                                            <div className="mb-2">
                                                <label className="form-label" style={{ fontSize: 13 }}>Account Holder Name *</label>
                                                <input
                                                    type="text"
                                                    className="form-control form-control-sm"
                                                    value={bankAccountHolder}
                                                    onChange={(e) => setBankAccountHolder(e.target.value)}
                                                    placeholder="Name as per bank passbook"
                                                />
                                            </div>
                                            <div className="row g-2 mb-2">
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Bank Account Number *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={bankAccountNumber}
                                                        onChange={(e) => setBankAccountNumber(e.target.value.replace(/\D/g, ''))}
                                                        placeholder="Enter account number"
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Confirm Account Number *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={confirmBankAccountNumber}
                                                        onChange={(e) => setConfirmBankAccountNumber(e.target.value.replace(/\D/g, ''))}
                                                        placeholder="Re-enter account number"
                                                    />
                                                </div>
                                            </div>
                                            <div className="row g-2">
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>IFSC Code *</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={ifscCode}
                                                        maxLength={11}
                                                        onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                                                        placeholder="e.g. SBIN0001234"
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label" style={{ fontSize: 13 }}>Bank Name (Optional)</label>
                                                    <input
                                                        type="text"
                                                        className="form-control form-control-sm"
                                                        value={bankName}
                                                        onChange={(e) => setBankName(e.target.value)}
                                                        placeholder="e.g. State Bank of India"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowReturnDialog(false)}>
                                        Close
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-warning"
                                        onClick={handleReturnOrder}
                                        disabled={isSubmitting || !returnReason || !issueDescription || returnImages.length === 0}
                                    >
                                        {isSubmitting ? 'Submitting...' : 'Submit Return Request'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Chat Dialog */}
            {
                showChatDialog && (
                    <ChatModal orderId={orderId} userId={currentUserId} userRole={currentUserRole} onClose={() => setShowChatDialog(false)} />
                )
            }

            <Footer />
        </div>

    );
}

export default OrderDetails;
