// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { Link, useNavigate } from 'react-router-dom';
// import { ToastContainer, toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// // ====== CONFIG ======
// const API_BASE = 'https://cctvshoppee.onrender.com/api';
// axios.defaults.baseURL = API_BASE;
// // If your backend uses httpOnly cookies for auth, uncomment next line and enable credentials in server CORS
// // axios.defaults.withCredentials = true;

// function Login() {
//   const [formData, setFormData] = useState({
//     mobileNo: '',
//     password: '',
//     email: '',
//     otp: '',
//     newPassword: '',
//     confirmNewPassword: '',
//   });

//   const [errors, setErrors] = useState({});
//   const [showPassword, setShowPassword] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
//   const [showForgotPassword, setShowForgotPassword] = useState(false);
//   const [showOTP, setShowOTP] = useState(false);
//   const [showResetPassword, setShowResetPassword] = useState(false);
//   const [otpTimer, setOtpTimer] = useState(120);
//   const [isOtpValid, setIsOtpValid] = useState(true);
//   const [submitting, setSubmitting] = useState(false);

//   const navigate = useNavigate();

//   // Validators
//   const validateMobileNo = (mobileNo) => /^[0-9]{10}$/.test(mobileNo);

//   // Keep yours if you want a strict policy; otherwise soften a bit:
//   // require ≥8, one number, one special char
//   const validatePassword = (password) =>
//     /^(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/.test(password);

//   const handleChange = (e) => {
//     const { id, value } = e.target;
//     setFormData((prev) => ({ ...prev, [id]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     const newErrors = {};
//     if (!validateMobileNo(formData.mobileNo)) {
//       newErrors.mobileNo = 'Please enter a valid 10-digit mobile number.';
//     }
//     if (!validatePassword(formData.password)) {
//       newErrors.password =
//         'Password must be at least 8 characters and include a number & special character.';
//     }
//     setErrors(newErrors);

//     if (Object.keys(newErrors).length > 0) {
//       toast.error('Please correct the errors in the form.');
//       return;
//     }

//     try {
//       setSubmitting(true);
//       const { data } = await axios.post('/auth/login', {
//         mobileNo: formData.mobileNo,
//         password: formData.password,
//       });

//       // Support common shapes:
//       const token = data?.token || data?.accessToken || null;

//       if (token) {
//         localStorage.setItem('token', token);
//       }

//       toast.success('Login successful!');
//       navigate('/');
//     } catch (error) {
//       const msg =
//         error?.response?.data?.message ||
//         error?.response?.data ||
//         error?.message ||
//         'Error logging in. Please try again later.';
//       toast.error(String(msg));
//       console.error('Login error:', error?.response || error);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const togglePasswordVisibility = () => setShowPassword((s) => !s);
//   const toggleNewPasswordVisibility = () => setShowNewPassword((s) => !s);
//   const toggleConfirmNewPasswordVisibility = () => setShowConfirmNewPassword((s) => !s);

//   const handleForgotPassword = () => {
//     setShowForgotPassword(true);
//     setShowOTP(false);
//     setShowResetPassword(false);
//   };

//   const handleGetOTP = async () => {
//     if (!formData.email) {
//       toast.error('Please enter your email.');
//       return;
//     }
//     try {
//       await axios.post('/auth/forgot-password', { email: formData.email });
//       toast.success('OTP sent! Please check your email for your CCTV SHOPPEE verification code.');
//       setShowOTP(true);
//       setOtpTimer(120);
//       setIsOtpValid(true);
//     } catch (error) {
//       const msg =
//         error?.response?.data?.message ||
//         error?.response?.data ||
//         'Error sending OTP. Please try again later.';
//       toast.error(String(msg));
//     }
//   };

//   const handleVerifyOTP = async () => {
//     if (!formData.otp) {
//       toast.error('Please enter the OTP.');
//       return;
//     }
//     if (!isOtpValid) {
//       toast.error('OTP has expired. Please request a new OTP.');
//       return;
//     }
//     try {
//       await axios.post('/auth/verify-otp', {
//         email: formData.email,
//         otp: formData.otp,
//       });
//       toast.success('OTP verified!');
//       setShowResetPassword(true);
//     } catch (error) {
//       const msg =
//         error?.response?.data?.message ||
//         error?.response?.data ||
//         'Error verifying OTP. Please try again later.';
//       toast.error(String(msg));
//     }
//   };

//   const handleResendOTP = async () => {
//     try {
//       await axios.post('/auth/forgot-password', { email: formData.email });
//       toast.success('New OTP sent! Please check your email from CCTV SHOPPEE.');
//       setOtpTimer(120);
//       setIsOtpValid(true);
//     } catch (error) {
//       const msg =
//         error?.response?.data?.message ||
//         error?.response?.data ||
//         'Error resending OTP. Please try again later.';
//       toast.error(String(msg));
//     }
//   };

//   const handleResetPassword = async () => {
//     if (formData.newPassword !== formData.confirmNewPassword) {
//       toast.error('Passwords do not match.');
//       return;
//     }
//     if (!validatePassword(formData.newPassword)) {
//       toast.error(
//         'Password must be at least 8 characters and include a number & special character.'
//       );
//       return;
//     }
//     try {
//       await axios.post('/auth/reset-password', {
//         email: formData.email,
//         newPassword: formData.newPassword,
//       });
//       toast.success('Password reset successful!');
//       setShowForgotPassword(false);
//       // Optional: clear password fields
//       setFormData((p) => ({ ...p, password: '', newPassword: '', confirmNewPassword: '' }));
//     } catch (error) {
//       const msg =
//         error?.response?.data?.message ||
//         error?.response?.data ||
//         'Error resetting password. Please try again later.';
//       toast.error(String(msg));
//     }
//   };

//   useEffect(() => {
//     if (!showOTP) return;
//     if (otpTimer <= 0) {
//       setIsOtpValid(false);
//       return;
//     }
//     const t = setTimeout(() => setOtpTimer((v) => v - 1), 1000);
//     return () => clearTimeout(t);
//   }, [otpTimer, showOTP]);

//   return (
//     <div className="container pt-200" style={{ maxWidth: '1140px' }}>
//       <div className="row justify-content-center">
//         <div className="col-md-6">
//           <div className="tp-login-wrapper">
//             {!showForgotPassword ? (
//               <>
//                 <div className="tp-login-top text-center mb-30">
//                   <h3 className="tp-login-title">Login</h3>
//                   <p>
//                     Don’t have an account?{' '}
//                     <span><Link to="/register">Register here!</Link></span>
//                   </p>
//                 </div>
//                 <form onSubmit={handleSubmit} noValidate>
//                   <div className="mb-3">
//                     <label htmlFor="mobileNo" className="form-label">Mobile No</label>
//                     <input
//                       type="text"
//                       className={`form-control ${errors.mobileNo ? 'is-invalid' : ''}`}
//                       id="mobileNo"
//                       value={formData.mobileNo}
//                       onChange={handleChange}
//                       required
//                     />
//                     {errors.mobileNo && <div className="invalid-feedback">{errors.mobileNo}</div>}
//                   </div>

//                   <div className="mb-3">
//                     <label htmlFor="password" className="form-label">Password</label>
//                     <div className="input-group has-validation">
//                       <input
//                         type={showPassword ? 'text' : 'password'}
//                         className={`form-control ${errors.password ? 'is-invalid' : ''}`}
//                         id="password"
//                         value={formData.password}
//                         onChange={handleChange}
//                         required
//                       />
//                       <button
//                         type="button"
//                         className="btn btn-outline-secondary"
//                         onClick={togglePasswordVisibility}
//                         aria-label={showPassword ? 'Hide password' : 'Show password'}
//                       >
//                         {showPassword ? 'Hide' : 'Show'}
//                       </button>
//                       {errors.password && (
//                         <div className="invalid-feedback d-block">{errors.password}</div>
//                       )}
//                     </div>
//                   </div>

//                   <div className="d-flex justify-content-end mb-3">
//                     <button
//                       type="button"
//                       className="btn btn-link"
//                       onClick={handleForgotPassword}
//                     >
//                       Forgot Password?
//                     </button>
//                   </div>

//                   <button
//                     type="submit"
//                     className="btn btn-primary w-100"
//                     disabled={submitting}
//                   >
//                     {submitting ? 'Logging in...' : 'Login'}
//                   </button>
//                 </form>
//               </>
//             ) : !showOTP ? (
//               <>
//                 <div className="tp-login-top text-center mb-30">
//                   <h3 className="tp-login-title">Forgot Password</h3>
//                   <p>Enter your email to receive an OTP</p>
//                 </div>
//                 <form onSubmit={(e) => e.preventDefault()}>
//                   <div className="mb-3">
//                     <label htmlFor="email" className="form-label">Email</label>
//                     <input
//                       type="email"
//                       className="form-control"
//                       id="email"
//                       value={formData.email}
//                       onChange={handleChange}
//                       required
//                     />
//                   </div>
//                   <button type="button" className="btn btn-primary w-100" onClick={handleGetOTP}>
//                     Get OTP
//                   </button>
//                 </form>
//               </>
//             ) : !showResetPassword ? (
//               <>
//                 <div className="tp-login-top text-center mb-30">
//                   <h3 className="tp-login-title">Verify OTP</h3>
//                   <p>Enter the OTP sent to your email</p>
//                 </div>
//                 <form onSubmit={(e) => e.preventDefault()}>
//                   <div className="mb-3">
//                     <label htmlFor="otp" className="form-label">OTP</label>
//                     <input
//                       type="text"
//                       className="form-control"
//                       id="otp"
//                       value={formData.otp}
//                       onChange={handleChange}
//                       required
//                     />
//                   </div>
//                   <div className="d-flex justify-content-between align-items-center mb-3">
//                     <button
//                       type="button"
//                       className="btn btn-link"
//                       disabled={isOtpValid}
//                       onClick={handleResendOTP}
//                     >
//                       Resend OTP
//                     </button>
//                     <span>OTP valid for: {otpTimer}s</span>
//                   </div>
//                   <button
//                     type="button"
//                     className="btn btn-primary w-100"
//                     onClick={handleVerifyOTP}
//                   >
//                     Verify OTP
//                   </button>
//                 </form>
//               </>
//             ) : (
//               <>
//                 <div className="tp-login-top text-center mb-30">
//                   <h3 className="tp-login-title">Reset Password</h3>
//                   <p>Enter your new password</p>
//                 </div>
//                 <form onSubmit={(e) => e.preventDefault()}>
//                   <div className="mb-3">
//                     <label htmlFor="newPassword" className="form-label">New Password</label>
//                     <div className="input-group">
//                       <input
//                         type={showNewPassword ? 'text' : 'password'}
//                         className="form-control"
//                         id="newPassword"
//                         value={formData.newPassword}
//                         onChange={handleChange}
//                         required
//                       />
//                       <button
//                         type="button"
//                         className="btn btn-outline-secondary"
//                         onClick={toggleNewPasswordVisibility}
//                       >
//                         {showNewPassword ? 'Hide' : 'Show'}
//                       </button>
//                     </div>
//                   </div>
//                   <div className="mb-3">
//                     <label htmlFor="confirmNewPassword" className="form-label">Confirm New Password</label>
//                     <div className="input-group">
//                       <input
//                         type={showConfirmNewPassword ? 'text' : 'password'}
//                         className="form-control"
//                         id="confirmNewPassword"
//                         value={formData.confirmNewPassword}
//                         onChange={handleChange}
//                         required
//                       />
//                       <button
//                         type="button"
//                         className="btn btn-outline-secondary"
//                         onClick={toggleConfirmNewPasswordVisibility}
//                       >
//                         {showConfirmNewPassword ? 'Hide' : 'Show'}
//                       </button>
//                     </div>
//                   </div>
//                   <button
//                     type="button"
//                     className="btn btn-primary w-100"
//                     onClick={handleResetPassword}
//                   >
//                     Reset Password
//                   </button>
//                 </form>
//               </>
//             )}
//           </div>
//         </div>
//       </div>
//       <ToastContainer />
//     </div>
//   );
// }

// export default Login;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from './AuthLayout';

// ====== CONFIG ======
const API_BASE = 'https://cctvshoppee.onrender.com/api';
axios.defaults.baseURL = API_BASE;
// If your backend uses httpOnly cookies for auth, uncomment next line and enable credentials in server CORS
// axios.defaults.withCredentials = true;

function Login() {
  const [formData, setFormData] = useState({
    mobileNo: '',
    password: '',
    email: '',
    otp: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [otpTimer, setOtpTimer] = useState(120);
  const [isOtpValid, setIsOtpValid] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // Validators
  const validateMobileOrEmail = (val) => {
    const trimmed = (val || '').trim();
    if (!trimmed) return false;
    const isMobile = /^[0-9]{10}$/.test(trimmed);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    return isMobile || isEmail;
  };

  // Keep yours if you want a strict policy; otherwise soften a bit:
  // require ≥8, one number, one special char
  const validatePassword = (password) =>
    /^(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/.test(password);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!validateMobileOrEmail(formData.mobileNo)) {
      newErrors.mobileNo = 'Please enter a valid 10-digit Mobile No or Email ID.';
    }
    if (!validatePassword(formData.password)) {
      newErrors.password =
        'Password must be at least 8 characters and include a number & special character.';
    }
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error('Please correct the errors in the form.');
      return;
    }

    try {
      setSubmitting(true);
      const identifierVal = (formData.mobileNo || '').trim();
      const { data } = await axios.post('/auth/login', {
        identifier: identifierVal,
        mobileNo: identifierVal,
        email: identifierVal,
        password: formData.password,
      });

      // Support common shapes:
      const token = data?.token || data?.accessToken || null;

      if (token) {
        localStorage.setItem('token', token);
        if (data?.userId) {
          localStorage.setItem('userId', data.userId);
        }
        window.dispatchEvent(new Event('authChange'));
      }

      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        error?.message ||
        'Error logging in. Please try again later.';
      toast.error(String(msg));
      console.error('Login error:', error?.response || error);
    } finally {
      setSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => setShowPassword((s) => !s);
  const toggleNewPasswordVisibility = () => setShowNewPassword((s) => !s);
  const toggleConfirmNewPasswordVisibility = () => setShowConfirmNewPassword((s) => !s);

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    setShowOTP(false);
    setShowResetPassword(false);
  };

  const handleGetOTP = async () => {
    const input = (formData.email || '').trim();
    if (!input) {
      toast.error('Please enter your registered email or mobile number.');
      return;
    }
    try {
      const { data } = await axios.post('/auth/forgot-password', {
        email: input,
        mobileNo: input,
        identifier: input,
      });
      toast.success(data?.message || 'OTP sent! Please check your email and WhatsApp.');
      setShowOTP(true);
      setOtpTimer(120);
      setIsOtpValid(true);
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        'Error sending OTP. Please try again later.';
      toast.error(String(msg));
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.otp) {
      toast.error('Please enter the OTP.');
      return;
    }
    if (!isOtpValid) {
      toast.error('OTP has expired. Please request a new OTP.');
      return;
    }
    const input = (formData.email || '').trim();
    try {
      await axios.post('/auth/verify-otp', {
        email: input,
        mobileNo: input,
        identifier: input,
        otp: formData.otp,
      });
      toast.success('OTP verified!');
      setShowResetPassword(true);
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        'Error verifying OTP. Please try again later.';
      toast.error(String(msg));
    }
  };

  const handleResendOTP = async () => {
    const input = (formData.email || '').trim();
    try {
      const { data } = await axios.post('/auth/forgot-password', {
        email: input,
        mobileNo: input,
        identifier: input,
      });
      toast.success(data?.message || 'New OTP sent to your email and WhatsApp.');
      setOtpTimer(120);
      setIsOtpValid(true);
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        'Error resending OTP. Please try again later.';
      toast.error(String(msg));
    }
  };

  const handleResetPassword = async () => {
    if (formData.newPassword !== formData.confirmNewPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!validatePassword(formData.newPassword)) {
      toast.error(
        'Password must be at least 8 characters and include a number & special character.'
      );
      return;
    }
    const input = (formData.email || '').trim();
    try {
      await axios.post('/auth/reset-password', {
        email: input,
        mobileNo: input,
        identifier: input,
        newPassword: formData.newPassword,
      });
      toast.success('Password reset successful! Please log in with your new password.');
      setShowForgotPassword(false);
      setShowOTP(false);
      setShowResetPassword(false);
      setFormData((p) => ({ ...p, password: '', newPassword: '', confirmNewPassword: '' }));
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data ||
        'Error resetting password. Please try again later.';
      toast.error(String(msg));
    }
  };

  useEffect(() => {
    if (!showOTP) return;
    if (otpTimer <= 0) {
      setIsOtpValid(false);
      return;
    }
    const t = setTimeout(() => setOtpTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [otpTimer, showOTP]);

  const inputStyle = {
    height: '44px',
    borderRadius: '10px',
    border: '1px solid #CBD5E1',
    fontSize: '14px',
    padding: '0 14px',
  };

  const labelStyle = {
    fontSize: '13px',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '6px',
  };

  const primaryBtnStyle = {
    height: '44px',
    borderRadius: '10px',
    backgroundColor: '#2874F0',
    border: 'none',
    color: '#FFFFFF',
    fontSize: '14.5px',
    fontWeight: 700,
    width: '100%',
    cursor: 'pointer',
  };

  const panelTitle = !showForgotPassword
    ? 'Welcome Back to CCTV Shoppee'
    : 'Recover Your Account Safely';

  const panelSubtitle = !showForgotPassword
    ? 'Sign in to track your CCTV orders, manage your wishlist, and check live Razorpay refund updates.'
    : 'Verify your identity via OTP to reset your password and regain instant access to your account.';

  return (
    <AuthLayout panelTitle={panelTitle} panelSubtitle={panelSubtitle}>
      {!showForgotPassword ? (
        <>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
              Sign In
            </h1>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Don&apos;t have an account?{' '}
              <Link to="/register" style={{ color: '#2874F0', fontWeight: 600, textDecoration: 'none' }}>
                Create one free
              </Link>
            </p>
          </div>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="mobileNo" className="form-label" style={labelStyle}>
                Mobile No / Email ID
              </label>
              <input
                type="text"
                className={`form-control ${errors.mobileNo ? 'is-invalid' : ''}`}
                id="mobileNo"
                placeholder="Enter 10-digit mobile number or email ID"
                value={formData.mobileNo}
                onChange={handleChange}
                style={inputStyle}
                required
              />
              {errors.mobileNo && <div className="invalid-feedback">{errors.mobileNo}</div>}
            </div>

            <div className="mb-2">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label htmlFor="password" className="form-label" style={{ ...labelStyle, marginBottom: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  className="btn btn-link p-0"
                  style={{ fontSize: '12.5px', fontWeight: 600, color: '#2874F0', textDecoration: 'none' }}
                  onClick={handleForgotPassword}
                >
                  Forgot Password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  id="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  style={{ ...inputStyle, paddingRight: '42px' }}
                  required
                />
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '18px',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  <i className={showPassword ? 'las la-eye-slash' : 'las la-eye'}></i>
                </button>
              </div>
              {errors.password && (
                <div className="invalid-feedback d-block">{errors.password}</div>
              )}
            </div>

            <button
              type="submit"
              style={{ ...primaryBtnStyle, marginTop: '18px', opacity: submitting ? 0.7 : 1 }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </>
      ) : !showOTP ? (
        <>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
              Forgot Password
            </h1>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Enter your registered email or mobile number to receive a verification OTP.
            </p>
          </div>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label" style={labelStyle}>
                Email / Mobile No
              </label>
              <input
                type="text"
                className="form-control"
                id="email"
                placeholder="Enter registered email or 10-digit mobile number"
                value={formData.email}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>
            <button type="button" style={primaryBtnStyle} onClick={handleGetOTP}>
              Send OTP
            </button>
            <div className="text-center mt-3">
              <button
                type="button"
                className="btn btn-link btn-sm"
                style={{ color: '#2874F0', fontWeight: 600, textDecoration: 'none' }}
                onClick={() => setShowForgotPassword(false)}
              >
                <i className="las la-arrow-left me-1"></i>
                Back to Login
              </button>
            </div>
          </form>
        </>
      ) : !showResetPassword ? (
        <>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
              Verify OTP
            </h1>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Enter the OTP sent to your registered email or WhatsApp.
            </p>
          </div>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="mb-3">
              <label htmlFor="otp" className="form-label" style={labelStyle}>OTP Code</label>
              <input
                type="text"
                className="form-control"
                id="otp"
                placeholder="Enter 4-digit OTP"
                value={formData.otp}
                onChange={handleChange}
                style={{ ...inputStyle, letterSpacing: '3px', fontWeight: 700 }}
                required
              />
            </div>
            <div className="d-flex justify-content-between align-items-center mb-3" style={{ fontSize: '13px' }}>
              <button
                type="button"
                className="btn btn-link p-0"
                style={{ color: '#2874F0', fontWeight: 600, textDecoration: 'none', fontSize: '13px' }}
                disabled={isOtpValid}
                onClick={handleResendOTP}
              >
                Resend OTP
              </button>
              <span style={{ color: '#64748B', fontWeight: 600 }}>Valid for: {otpTimer}s</span>
            </div>
            <button type="button" style={primaryBtnStyle} onClick={handleVerifyOTP}>
              Verify OTP
            </button>
            <div className="text-center mt-3">
              <button
                type="button"
                className="btn btn-link btn-sm"
                style={{ color: '#64748B', textDecoration: 'none' }}
                onClick={() => setShowOTP(false)}
              >
                Change Email / Mobile
              </button>
            </div>
          </form>
        </>
      ) : (
        <>
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
              Reset Password
            </h1>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Choose a strong new password for your account.
            </p>
          </div>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="mb-3">
              <label htmlFor="newPassword" className="form-label" style={labelStyle}>New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  className="form-control"
                  id="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  style={{ ...inputStyle, paddingRight: '42px' }}
                  required
                />
                <button
                  type="button"
                  onClick={toggleNewPasswordVisibility}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '18px',
                    cursor: 'pointer',
                  }}
                >
                  <i className={showNewPassword ? 'las la-eye-slash' : 'las la-eye'}></i>
                </button>
              </div>
            </div>
            <div className="mb-3">
              <label htmlFor="confirmNewPassword" className="form-label" style={labelStyle}>Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showConfirmNewPassword ? 'text' : 'password'}
                  className="form-control"
                  id="confirmNewPassword"
                  placeholder="Re-enter new password"
                  value={formData.confirmNewPassword}
                  onChange={handleChange}
                  style={{ ...inputStyle, paddingRight: '42px' }}
                  required
                />
                <button
                  type="button"
                  onClick={toggleConfirmNewPasswordVisibility}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#64748B',
                    fontSize: '18px',
                    cursor: 'pointer',
                  }}
                >
                  <i className={showConfirmNewPassword ? 'las la-eye-slash' : 'las la-eye'}></i>
                </button>
              </div>
            </div>
            <button type="button" style={primaryBtnStyle} onClick={handleResetPassword}>
              Reset Password
            </button>
          </form>
        </>
      )}
      <ToastContainer position="bottom-right" autoClose={2500} />
    </AuthLayout>
  );
}

export default Login;
