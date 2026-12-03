// src/components/Register.js
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../Components/AuthLayout';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    mobileNo: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password) => {
    const re = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
    return re.test(password);
  };

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [id]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters long and include a special character.';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const response = await axios.post('https://cctvshoppee.onrender.com/api/auth/register', {
          name: formData.name,
          mobileNo: formData.mobileNo,
          email: formData.email,
          password: formData.password,
        });

        if (response.data === 'User registered') {
          toast.success('Registration successful! Redirecting to login...');
          setTimeout(() => navigate('/login'), 1200);
        }
      } catch (error) {
        if (error.response && error.response.data) {
          toast.error(error.response.data);
        } else {
          toast.error('Error registering user. Please try again later.');
        }
      }
    } else {
      toast.error('Please correct the errors in the form.');
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const inputStyle = {
    height: '42px',
    borderRadius: '10px',
    border: '1px solid #CBD5E1',
    fontSize: '13.5px',
    padding: '0 14px',
  };

  const labelStyle = {
    fontSize: '13px',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '5px',
  };

  return (
    <AuthLayout
      panelTitle="Create Your CCTV Shoppee Account"
      panelSubtitle="Join thousands of customers across India for fast checkout, order tracking, and exclusive security deals."
    >
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '6px' }}>
          Create Account
        </h1>
        <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#2874F0', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="name" className="form-label" style={labelStyle}>Full Name *</label>
            <input
              type="text"
              className="form-control"
              id="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              style={inputStyle}
              required
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="mobileNo" className="form-label" style={labelStyle}>Mobile Number *</label>
            <input
              type="text"
              className="form-control"
              id="mobileNo"
              placeholder="10-digit mobile number"
              value={formData.mobileNo}
              onChange={handleChange}
              style={inputStyle}
              required
            />
          </div>
          <div className="col-12">
            <label htmlFor="email" className="form-label" style={labelStyle}>Email Address *</label>
            <input
              type="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              id="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              style={inputStyle}
              required
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="password" className="form-label" style={labelStyle}>Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                id="password"
                placeholder="Min 8 chars + special char"
                value={formData.password}
                onChange={handleChange}
                style={{ ...inputStyle, paddingRight: '40px' }}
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
                }}
              >
                <i className={showPassword ? 'las la-eye-slash' : 'las la-eye'}></i>
              </button>
            </div>
            {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="confirmPassword" className="form-label" style={labelStyle}>Confirm Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                id="confirmPassword"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                style={{ ...inputStyle, paddingRight: '40px' }}
                required
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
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
                <i className={showConfirmPassword ? 'las la-eye-slash' : 'las la-eye'}></i>
              </button>
            </div>
            {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
          </div>
          <div className="col-12">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
              />
              <label className="form-check-label" htmlFor="agreeTerms" style={{ fontSize: '12.5px', color: '#475569' }}>
                I agree to the{' '}
                <Link to="/term-conditions" style={{ color: '#2874F0', textDecoration: 'none', fontWeight: 600 }}>
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" style={{ color: '#2874F0', textDecoration: 'none', fontWeight: 600 }}>
                  Privacy Policy
                </Link>
              </label>
            </div>
          </div>
          <div className="col-12">
            <button
              type="submit"
              style={{
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#2874F0',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '14.5px',
                fontWeight: 700,
                width: '100%',
                cursor: 'pointer',
              }}
            >
              Create Account
            </button>
          </div>
        </div>
      </form>
      <ToastContainer position="bottom-right" autoClose={2500} />
    </AuthLayout>
  );
}

export default Register;
