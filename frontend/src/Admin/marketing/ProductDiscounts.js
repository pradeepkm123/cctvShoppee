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
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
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
  name: '',
  discountType: 'percentage',
  discountValue: '',
  targetType: 'product',
  productIds: [],
  category: '',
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

const ProductDiscounts = () => {
  const [discounts, setDiscounts] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingDiscountId, setEditingDiscountId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [discountRes, prodRes, catRes, custRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/discounts`, { headers: getAdminAuthHeaders() }),
        axios.get(`${API_URL}/api/products`),
        axios.get(`${API_URL}/api/categories`),
        axios.get(`${API_URL}/api/admin/marketing/customers`, {
          params: { search: customerSearch },
          headers: getAdminAuthHeaders(),
        }),
      ]);
      setDiscounts(discountRes.data?.discounts || []);
      setProducts(prodRes.data?.products || prodRes.data || []);
      setCategories(catRes.data?.categories || catRes.data || []);
      setCustomers(custRes.data?.customers || []);
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to load discounts',
      });
    }
  }, [customerSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleCustomerSelection = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleStartEdit = (d) => {
    setEditingDiscountId(d._id);
    setForm({
      name: d.name || '',
      discountType: d.discountType || 'percentage',
      discountValue: d.discountValue ?? '',
      targetType: d.targetType || 'product',
      productIds: (d.productIds || []).map((p) => (typeof p === 'object' ? p._id : p)),
      category: d.category || '',
      customerTargetType: d.customerTargetType || 'all',
      notifyCustomers: false,
      startDate: toDateTimeLocal(d.startDate),
      endDate: toDateTimeLocal(d.endDate),
    });
    setSelectedUserIds(
      (d.targetUsers || []).map((u) => (typeof u === 'object' ? u._id : u))
    );
    setFeedback({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingDiscountId(null);
    setForm(INITIAL_FORM);
    setSelectedUserIds([]);
  };

  const handleSubmitDiscount = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const numericVal = Number(form.discountValue);
    if (!Number.isFinite(numericVal) || numericVal <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a valid discount value greater than 0.' });
      return;
    }
    if (form.discountType === 'percentage' && numericVal > 100) {
      setFeedback({
        type: 'error',
        text: `Percentage discount must be between 1 and 100. Switch Discount Type to "Flat Amount (₹)" to give ₹${numericVal} off.`,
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
      if (editingDiscountId) {
        await axios.put(`${API_URL}/api/admin/discounts/${editingDiscountId}`, payload, {
          headers: getAdminAuthHeaders(),
        });
        setFeedback({ type: 'success', text: 'Product discount updated successfully!' });
        setEditingDiscountId(null);
      } else {
        const res = await axios.post(`${API_URL}/api/admin/discounts`, payload, {
          headers: getAdminAuthHeaders(),
        });
        const notifiedMsg =
          res.data?.notifiedCount > 0
            ? ` and sent notification to ${res.data.notifiedCount} customer(s)`
            : '';
        setFeedback({
          type: 'success',
          text: `Product discount created successfully${notifiedMsg}!`,
        });
      }
      setForm(INITIAL_FORM);
      setSelectedUserIds([]);
      await loadData();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save discount',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await axios.patch(
        `${API_URL}/api/admin/discounts/${id}/toggle`,
        {},
        { headers: getAdminAuthHeaders() }
      );
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', text: 'Failed to toggle discount' });
    }
  };

  const handleNotifyCustomers = async (id) => {
    try {
      const res = await axios.post(
        `${API_URL}/api/admin/discounts/${id}/notify`,
        {},
        { headers: getAdminAuthHeaders() }
      );
      setFeedback({
        type: 'success',
        text: res.data?.message || 'Notifications sent!',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to send notifications',
      });
    }
  };

  const confirmDeleteDiscount = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await axios.delete(`${API_URL}/api/admin/discounts/${deleteTarget._id}`, {
        headers: getAdminAuthHeaders(),
      });
      setFeedback({
        type: 'success',
        text: res.data?.message || `Discount "${deleteTarget.name}" deleted!`,
      });
      if (editingDiscountId === deleteTarget._id) {
        handleCancelEdit();
      }
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to delete discount',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Product Discounts
      </Typography>

      {feedback.text && (
        <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
          {feedback.text}
        </Alert>
      )}

      <Card sx={{ mb: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2.5 }}>
            {editingDiscountId
              ? `Edit Discount (${form.name})`
              : 'Create Product / Category Discount'}
          </Typography>

          <Box component="form" onSubmit={handleSubmitDiscount}>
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
                name="name"
                label="Discount Name"
                placeholder="e.g. Summer CCTV Sale"
                value={form.name}
                onChange={handleChange}
                required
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
                type="number"
                name="discountValue"
                label={form.discountType === 'percentage' ? 'Discount Percentage (%)' : 'Discount Amount (₹)'}
                placeholder={form.discountType === 'percentage' ? '1 to 100' : 'e.g. 500'}
                inputProps={{
                  min: 1,
                  max: form.discountType === 'percentage' ? 100 : undefined,
                }}
                helperText={
                  form.discountType === 'percentage'
                    ? 'Enter 1–100% (use Flat Amount ₹ for fixed rupee discount)'
                    : 'Enter flat discount amount in ₹'
                }
                value={form.discountValue}
                onChange={handleChange}
                required
              />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' },
                gap: 2,
                mb: 2,
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                name="targetType"
                label="Apply To"
                value={form.targetType}
                onChange={handleChange}
              >
                <MenuItem value="product">Selected Products</MenuItem>
                <MenuItem value="category">Product Category</MenuItem>
              </TextField>

              {form.targetType === 'product' ? (
                <FormControl fullWidth size="small">
                  <InputLabel>Select Products</InputLabel>
                  <Select
                    multiple
                    name="productIds"
                    value={form.productIds}
                    onChange={handleChange}
                    input={<OutlinedInput label="Select Products" />}
                    renderValue={(selected) =>
                      products
                        .filter((p) => selected.includes(p._id))
                        .map((p) => p.name)
                        .join(', ')
                    }
                  >
                    {products.map((prod) => (
                      <MenuItem key={prod._id} value={prod._id}>
                        <Checkbox checked={form.productIds.includes(prod._id)} />
                        <ListItemText
                          primary={`${prod.name} (₹${prod.newPrice || prod.price || 0})`}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <TextField
                  select
                  fullWidth
                  size="small"
                  name="category"
                  label="Select Category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat._id} value={cat.name}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 2,
                mb: 2,
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                name="customerTargetType"
                label="Send Discount To"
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
              {!editingDiscountId ? (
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
                  label="Send instant real-time notification to selected customers"
                />
              ) : (
                <Box />
              )}

              <Box sx={{ display: 'flex', gap: 1.5 }}>
                {editingDiscountId && (
                  <Button variant="outlined" color="secondary" onClick={handleCancelEdit}>
                    Cancel Edit
                  </Button>
                )}
                <Button type="submit" variant="contained" size="medium" disabled={loading}>
                  {loading
                    ? 'Saving...'
                    : editingDiscountId
                    ? 'Update Discount'
                    : 'Create Discount & Send'}
                </Button>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F9FAFB' }}>
            <TableRow>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Discount</strong></TableCell>
              <TableCell><strong>Products / Category</strong></TableCell>
              <TableCell><strong>Customers</strong></TableCell>
              <TableCell><strong>Ends</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {discounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No discounts created yet.
                </TableCell>
              </TableRow>
            ) : (
              discounts.map((d) => (
                <TableRow key={d._id}>
                  <TableCell><strong>{d.name}</strong></TableCell>
                  <TableCell>
                    {d.discountType === 'percentage'
                      ? `${d.discountValue}%`
                      : `₹${d.discountValue}`}
                  </TableCell>
                  <TableCell>
                    {d.targetType === 'product'
                      ? `${d.productIds?.length || 0} product(s)`
                      : `Category: ${d.category}`}
                  </TableCell>
                  <TableCell>
                    {d.customerTargetType === 'specific_users' ? (
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {(d.targetUsers || []).map((u) => (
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
                  <TableCell>{new Date(d.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={d.isActive ? 'Active' : 'Inactive'}
                      color={d.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end', alignItems: 'center' }}>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleNotifyCustomers(d._id)}
                      >
                        Notify
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleToggle(d._id)}
                      >
                        {d.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Tooltip title="Edit Discount">
                        <IconButton
                          size="small"
                          color="primary"
                          aria-label="Edit discount"
                          onClick={() => handleStartEdit(d)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Discount">
                        <IconButton
                          size="small"
                          color="error"
                          aria-label="Delete discount"
                          onClick={() => setDeleteTarget(d)}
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
        <DialogTitle>Delete Discount?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete discount <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteDiscount}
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

export default ProductDiscounts;
