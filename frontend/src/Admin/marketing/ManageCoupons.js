import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const INITIAL_FORM = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  minimumOrderAmount: 0,
  maximumDiscount: '',
  usageLimit: '',
  perUserLimit: 1,
  customerTargetType: 'specific_users',
  notifyCustomers: true,
  startDate: '',
  endDate: '',
};

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const ManageCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingCouponId, setEditingCouponId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCouponsAndCustomers = useCallback(async () => {
    try {
      const [couponRes, custRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/coupons`, { headers: getAdminAuthHeaders() }),
        axios.get(`${API_URL}/api/admin/marketing/customers`, {
          params: { search: customerSearch },
          headers: getAdminAuthHeaders(),
        }),
      ]);
      setCoupons(couponRes.data?.coupons || []);
      setCustomers(custRes.data?.customers || []);
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to load coupons',
      });
    }
  }, [customerSearch]);

  useEffect(() => {
    loadCouponsAndCustomers();
  }, [loadCouponsAndCustomers]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const toggleCustomerSelection = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleStartEdit = (coupon) => {
    setEditingCouponId(coupon._id);
    setForm({
      code: coupon.code || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: coupon.discountValue ?? '',
      minimumOrderAmount: coupon.minimumOrderAmount ?? 0,
      maximumDiscount: coupon.maximumDiscount ?? '',
      usageLimit: coupon.usageLimit ?? '',
      perUserLimit: coupon.perUserLimit ?? 1,
      customerTargetType: coupon.customerTargetType || 'all',
      notifyCustomers: false,
      startDate: toDateTimeLocal(coupon.startDate),
      endDate: toDateTimeLocal(coupon.endDate),
    });
    setSelectedUserIds(
      (coupon.targetUsers || []).map((u) => (typeof u === 'object' ? u._id : u))
    );
    setFeedback({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCouponId(null);
    setForm(INITIAL_FORM);
    setSelectedUserIds([]);
  };

  const handleSubmitCoupon = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const numericVal = Number(form.discountValue);
    if (!Number.isFinite(numericVal) || numericVal <= 0) {
      setFeedback({ type: 'error', text: 'Discount value must be greater than 0.' });
      return;
    }
    if (form.discountType === 'percentage' && numericVal > 100) {
      setFeedback({
        type: 'error',
        text: `Percentage discount must be between 1 and 100. Switch Discount Type to "Flat Amount (₹)" for ₹${numericVal} off.`,
      });
      return;
    }
    if (form.customerTargetType === 'specific_users' && selectedUserIds.length === 0) {
      setFeedback({ type: 'error', text: 'Please select at least one customer.' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : form.startDate,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : form.endDate,
        targetUsers: form.customerTargetType === 'specific_users' ? selectedUserIds : [],
      };

      if (editingCouponId) {
        await axios.put(`${API_URL}/api/admin/coupons/${editingCouponId}`, payload, {
          headers: getAdminAuthHeaders(),
        });
        setFeedback({ type: 'success', text: 'Coupon updated successfully!' });
        setEditingCouponId(null);
      } else {
        const res = await axios.post(`${API_URL}/api/admin/coupons`, payload, {
          headers: getAdminAuthHeaders(),
        });
        const notifiedMsg =
          res.data?.notifiedCount > 0
            ? ` and sent notification to ${res.data.notifiedCount} customer(s)`
            : '';
        setFeedback({
          type: 'success',
          text: `Coupon created successfully${notifiedMsg}!`,
        });
      }

      setForm(INITIAL_FORM);
      setSelectedUserIds([]);
      await loadCouponsAndCustomers();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Coupon save failed',
      });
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
      await loadCouponsAndCustomers();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Update failed',
      });
    }
  };

  const handleNotifyCustomers = async (id) => {
    try {
      const res = await axios.post(
        `${API_URL}/api/admin/coupons/${id}/notify`,
        {},
        { headers: getAdminAuthHeaders() }
      );
      setFeedback({
        type: 'success',
        text: res.data?.message || 'Coupon notification sent!',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send notifications',
      });
    }
  };

  const confirmDeleteCoupon = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await axios.delete(`${API_URL}/api/admin/coupons/${deleteTarget._id}`, {
        headers: getAdminAuthHeaders(),
      });
      setFeedback({
        type: 'success',
        text: res.data?.message || `Coupon "${deleteTarget.code}" deleted!`,
      });
      if (editingCouponId === deleteTarget._id) {
        handleCancelEdit();
      }
      setDeleteTarget(null);
      await loadCouponsAndCustomers();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete coupon',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Coupon Management
      </Typography>

      {feedback.text && (
        <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
          {feedback.text}
        </Alert>
      )}

      <Card sx={{ mb: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2.5 }}>
            {editingCouponId ? `Edit Coupon (${form.code})` : 'Create New Coupon'}
          </Typography>
          <Box component="form" onSubmit={handleSubmitCoupon}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 2,
                mb: 2,
              }}
            >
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
              <TextField
                fullWidth
                size="small"
                name="description"
                label="Description"
                value={form.description}
                onChange={handleChange}
              />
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

              <TextField
                fullWidth
                size="small"
                name="discountValue"
                type="number"
                label={form.discountType === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
                placeholder={form.discountType === 'percentage' ? '1 to 100' : 'e.g. 500'}
                inputProps={{
                  min: 1,
                  max: form.discountType === 'percentage' ? 100 : undefined,
                }}
                value={form.discountValue}
                onChange={handleChange}
                required
              />
              <TextField
                fullWidth
                size="small"
                name="minimumOrderAmount"
                type="number"
                label="Min Order Amount (₹)"
                value={form.minimumOrderAmount}
                onChange={handleChange}
              />
              <TextField
                fullWidth
                size="small"
                name="maximumDiscount"
                type="number"
                label="Max Discount (₹)"
                value={form.maximumDiscount}
                onChange={handleChange}
              />

              <TextField
                fullWidth
                size="small"
                name="usageLimit"
                type="number"
                label="Total Usage Limit"
                value={form.usageLimit}
                onChange={handleChange}
              />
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
              <TextField
                select
                fullWidth
                size="small"
                name="customerTargetType"
                label="Send Coupon To"
                value={form.customerTargetType}
                onChange={handleChange}
              >
                <MenuItem value="specific_users">Specific Customers</MenuItem>
                <MenuItem value="all">All Customers</MenuItem>
              </TextField>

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
            </Box>

            {form.customerTargetType === 'specific_users' && (
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 1,
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={600}>
                    Select Customers ({selectedUserIds.length} selected)
                  </Typography>
                  <TextField
                    size="small"
                    placeholder="Search by name, email, or phone..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    sx={{ minWidth: 260 }}
                  />
                </Box>
                <List dense sx={{ maxHeight: 200, overflowY: 'auto' }}>
                  {customers.map((cust) => (
                    <ListItem
                      key={cust._id}
                      button
                      onClick={() => toggleCustomerSelection(cust._id)}
                    >
                      <Checkbox
                        edge="start"
                        checked={selectedUserIds.includes(cust._id)}
                        tabIndex={-1}
                        disableRipple
                      />
                      <ListItemText
                        primary={cust.name}
                        secondary={`${cust.email} • ${cust.mobileNo}`}
                      />
                    </ListItem>
                  ))}
                  {customers.length === 0 && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ p: 2, textAlign: 'center' }}
                    >
                      No matching customers found.
                    </Typography>
                  )}
                </List>
              </Paper>
            )}

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              {!editingCouponId ? (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={form.notifyCustomers}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          notifyCustomers: e.target.checked,
                        }))
                      }
                    />
                  }
                  label="Assign to My Offers & send instant notification to selected customers"
                />
              ) : (
                <Box />
              )}

              <Box sx={{ display: 'flex', gap: 1.5 }}>
                {editingCouponId && (
                  <Button variant="outlined" color="secondary" onClick={handleCancelEdit}>
                    Cancel Edit
                  </Button>
                )}
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading
                    ? 'Saving...'
                    : editingCouponId
                    ? 'Update Coupon'
                    : 'Create Coupon & Send'}
                </Button>
              </Box>
            </Box>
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
              <TableCell><strong>Customers</strong></TableCell>
              <TableCell><strong>Used</strong></TableCell>
              <TableCell><strong>Validity</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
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
                    {coupon.customerTargetType === 'specific_users' ? (
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {(coupon.targetUsers || []).map((u) => (
                          <Chip
                            key={u._id || u}
                            label={u.name || u.mobileNo || u.email || 'Customer'}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    ) : (
                      <Chip label="All Customers" size="small" />
                    )}
                  </TableCell>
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
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end', alignItems: 'center' }}>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleNotifyCustomers(coupon._id)}
                      >
                        Notify
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color={coupon.isActive ? 'warning' : 'primary'}
                        onClick={() => toggleCoupon(coupon._id)}
                      >
                        {coupon.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Tooltip title="Edit Coupon">
                        <IconButton
                          size="small"
                          color="primary"
                          aria-label="Edit coupon"
                          onClick={() => handleStartEdit(coupon)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Coupon">
                        <IconButton
                          size="small"
                          color="error"
                          aria-label="Delete coupon"
                          onClick={() => setDeleteTarget(coupon)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
      >
        <DialogTitle>Delete Coupon?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete coupon <strong>{deleteTarget?.code}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteCoupon}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageCoupons;
