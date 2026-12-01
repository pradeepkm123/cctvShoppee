import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AdminApiAuthBanner, { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const INITIAL_FORM = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  minimumOrderAmount: 0,
  maximumDiscount: '',
  usageLimit: '',
  perUserLimit: 1,
  startDate: '',
  endDate: '',
};

const ManageCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState(INITIAL_FORM);

  const loadCoupons = useCallback(async () => {
    try {
      setAuthError('');
      const response = await axios.get(`${API_URL}/api/admin/coupons`, {
        headers: getAdminAuthHeaders(),
      });
      setCoupons(response.data.coupons || []);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      } else {
        setFeedback({
          type: 'error',
          text: error.response?.data?.message || 'Failed to load coupons',
        });
      }
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', text: '' });

    try {
      await axios.post(`${API_URL}/api/admin/coupons`, form, {
        headers: getAdminAuthHeaders(),
      });

      setFeedback({ type: 'success', text: 'Coupon created successfully!' });
      setForm(INITIAL_FORM);
      await loadCoupons();
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      } else {
        setFeedback({
          type: 'error',
          text: error.response?.data?.message || 'Coupon creation failed',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleCoupon = async (id) => {
    try {
      await axios.patch(
        `${API_URL}/api/admin/coupons/${id}/toggle`,
        {},
        { headers: getAdminAuthHeaders() }
      );
      await loadCoupons();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Update failed',
      });
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Coupon Management
      </Typography>

      <AdminApiAuthBanner authError={authError} onAuthenticated={loadCoupons} />

      {feedback.text && (
        <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
          {feedback.text}
        </Alert>
      )}

      <Card sx={{ mb: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Create New Coupon
          </Typography>
          <Box component="form" onSubmit={createCoupon}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  name="code"
                  label="Coupon Code"
                  placeholder="e.g. WELCOME100"
                  value={form.code}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  name="description"
                  label="Description"
                  value={form.description}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  name="discountType"
                  label="Discount Type"
                  value={form.discountType}
                  onChange={handleChange}
                >
                  <MenuItem value="percentage">Percentage (%)</MenuItem>
                  <MenuItem value="flat">Flat Amount (₹)</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  name="discountValue"
                  type="number"
                  label="Discount Value"
                  value={form.discountValue}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  name="minimumOrderAmount"
                  type="number"
                  label="Min Order Amount (₹)"
                  value={form.minimumOrderAmount}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  name="maximumDiscount"
                  type="number"
                  label="Max Discount (₹)"
                  value={form.maximumDiscount}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  name="usageLimit"
                  type="number"
                  label="Total Usage Limit"
                  value={form.usageLimit}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  name="perUserLimit"
                  type="number"
                  label="Per Customer Limit"
                  inputProps={{ min: 1 }}
                  value={form.perUserLimit}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="datetime-local"
                  name="startDate"
                  label="Start Date"
                  InputLabelProps={{ shrink: true }}
                  value={form.startDate}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="datetime-local"
                  name="endDate"
                  label="End Date"
                  InputLabelProps={{ shrink: true }}
                  value={form.endDate}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Coupon'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>

      <Typography variant="h6" fontWeight={600} sx={{ mb: 1.5 }}>
        All Coupons ({coupons.length})
      </Typography>
      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F9FAFB' }}>
            <TableRow>
              <TableCell><strong>Code</strong></TableCell>
              <TableCell><strong>Discount</strong></TableCell>
              <TableCell><strong>Min Order</strong></TableCell>
              <TableCell><strong>Used</strong></TableCell>
              <TableCell><strong>Validity</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No coupons created yet.
                </TableCell>
              </TableRow>
            ) : (
              coupons.map((coupon) => (
                <TableRow key={coupon._id}>
                  <TableCell>
                    <strong>{coupon.code}</strong>
                    {coupon.description && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {coupon.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {coupon.discountType === 'percentage'
                      ? `${coupon.discountValue}%`
                      : `₹${coupon.discountValue}`}
                  </TableCell>
                  <TableCell>₹{coupon.minimumOrderAmount || 0}</TableCell>
                  <TableCell>
                    {coupon.usedCount || 0}
                    {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}
                  </TableCell>
                  <TableCell>
                    {coupon.endDate
                      ? new Date(coupon.endDate).toLocaleDateString()
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={coupon.isActive ? 'Active' : 'Inactive'}
                      color={coupon.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      color={coupon.isActive ? 'warning' : 'primary'}
                      onClick={() => toggleCoupon(coupon._id)}
                    >
                      {coupon.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ManageCoupons;
