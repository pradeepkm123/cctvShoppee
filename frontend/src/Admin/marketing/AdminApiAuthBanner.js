import React, { useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
} from '@mui/material';

export const API_URL =
  process.env.REACT_APP_API_URL || 'https://cctvshoppee.onrender.com';

export const getAdminAuthHeaders = () => {
  const token =
    localStorage.getItem('adminJwtToken') || localStorage.getItem('token') || '';
  return {
    Authorization: `Bearer ${token}`,
  };
};

const AdminApiAuthBanner = ({ authError, onAuthenticated }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  if (!authError) return null;

  const handleAdminApiLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        identifier: identifier.trim(),
        email: identifier.trim(),
        mobileNo: identifier.trim(),
        password,
      });

      const token = res.data?.token;
      if (!token) {
        throw new Error('No token returned from server');
      }

      localStorage.setItem('adminJwtToken', token);
      if (onAuthenticated) onAuthenticated();
    } catch (err) {
      setLoginError(
        err.response?.data?.message || err.message || 'Admin login failed'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ mb: 3, border: '1px solid #FCD34D', backgroundColor: '#FFFBEB' }}>
      <CardContent>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {authError} — Sign in below with a MongoDB admin account to authorize Marketing API requests.
        </Alert>
        {loginError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {loginError}
          </Alert>
        )}
        <Box
          component="form"
          onSubmit={handleAdminApiLogin}
          sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}
        >
          <TextField
            size="small"
            label="Admin Email / Mobile"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            sx={{ minWidth: 220, backgroundColor: '#fff' }}
          />
          <TextField
            size="small"
            type="password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            sx={{ minWidth: 200, backgroundColor: '#fff' }}
          />
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Authorize Admin Session'}
          </Button>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Requires a user record in MongoDB with role: &quot;admin&quot;.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default AdminApiAuthBanner;
