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
import { Delete as DeleteIcon } from '@mui/icons-material';
import { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const INITIAL_FORM = {
  title: '',
  description: '',
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minimumOrderAmount: 0,
  maximumDiscount: '',
  targetType: 'specific_users',
  category: '',
  usageLimit: '',
  perUserLimit: 1,
  startDate: '',
  endDate: '',
};

const CustomerOffers = () => {
  const [offers, setOffers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [offersRes, customersRes, catsRes] = await Promise.all([
        axios.get(`${API_URL}/api/offers/admin/all`, { headers: getAdminAuthHeaders() }),
        axios.get(`${API_URL}/api/admin/marketing/customers`, {
          params: { search: customerSearch },
          headers: getAdminAuthHeaders(),
        }),
        axios.get(`${API_URL}/api/categories`),
      ]);
      setOffers(offersRes.data?.offers || []);
      setCustomers(customersRes.data?.customers || []);
      setCategories(catsRes.data?.categories || catsRes.data || []);
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to load offers',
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

  const handleCreateOffer = async (e) => {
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

    setLoading(true);
    try {
      const payload = {
        ...form,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : form.startDate,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : form.endDate,
        targetUsers: form.targetType === 'specific_users' ? selectedUserIds : [],
        maximumDiscount: form.maximumDiscount === '' ? null : Number(form.maximumDiscount),
        usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
      };

      const res = await axios.post(`${API_URL}/api/offers`, payload, {
        headers: getAdminAuthHeaders(),
      });

      setFeedback({
        type: 'success',
        text: `Personalized offer created and sent to ${res.data?.assignedCount || 0} customer(s)!`,
      });
      setForm(INITIAL_FORM);
      setSelectedUserIds([]);
      await loadData();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to create offer',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOffer = async (id) => {
    try {
      await axios.patch(
        `${API_URL}/api/offers/${id}/toggle`,
        {},
        { headers: getAdminAuthHeaders() }
      );
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', text: 'Failed to update offer status' });
    }
  };

  const confirmDeleteOffer = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await axios.delete(`${API_URL}/api/offers/${deleteTarget._id}`, {
        headers: getAdminAuthHeaders(),
      });
      setFeedback({
        type: 'success',
        text: res.data?.message || `Offer "${deleteTarget.code}" deleted!`,
      });
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', text: 'Failed to delete offer' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Customer Personalized Offers
      </Typography>

      {feedback.text && (
        <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
          {feedback.text}
        </Alert>
      )}

      <Card sx={{ mb: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2.5 }}>
            Create &amp; Send Personalized Offer
          </Typography>
          <Box component="form" onSubmit={handleCreateOffer}>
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
                name="title"
                label="Offer Title"
                placeholder="e.g. Exclusive CCTV Upgrade"
                value={form.title}
                onChange={handleChange}
                required
              />
              <TextField
                fullWidth
                size="small"
                name="code"
                label="Offer Code"
                placeholder="e.g. CCTV15"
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
                type="number"
                name="discountValue"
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
                type="number"
                name="minimumOrderAmount"
                label="Min Order Amount (₹)"
                value={form.minimumOrderAmount}
                onChange={handleChange}
              />

              <TextField
                select
                fullWidth
                size="small"
                name="targetType"
                label="Customer Targeting"
                value={form.targetType}
                onChange={handleChange}
              >
                <MenuItem value="specific_users">Selected Customers</MenuItem>
                <MenuItem value="category">Wishlist / Cart Category Interest</MenuItem>
                <MenuItem value="all">All Registered Customers</MenuItem>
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

            {form.targetType === 'category' && (
              <Box sx={{ mb: 2 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  name="category"
                  label="Target Category"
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
              </Box>
            )}

            {form.targetType === 'specific_users' && (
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

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? 'Assigning & Sending...' : 'Create Offer & Notify Customers'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead sx={{ backgroundColor: '#F9FAFB' }}>
            <TableRow>
              <TableCell><strong>Title</strong></TableCell>
              <TableCell><strong>Code</strong></TableCell>
              <TableCell><strong>Discount</strong></TableCell>
              <TableCell><strong>Target</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {offers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  No customer offers sent yet.
                </TableCell>
              </TableRow>
            ) : (
              offers.map((offer) => (
                <TableRow key={offer._id}>
                  <TableCell><strong>{offer.title}</strong></TableCell>
                  <TableCell><Chip label={offer.code} size="small" color="primary" variant="outlined" /></TableCell>
                  <TableCell>
                    {offer.discountType === 'percentage'
                      ? `${offer.discountValue}%`
                      : `₹${offer.discountValue}`}
                  </TableCell>
                  <TableCell>{offer.targetType}</TableCell>
                  <TableCell>
                    <Chip
                      label={offer.isActive ? 'Active' : 'Inactive'}
                      color={offer.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end', alignItems: 'center' }}>
                      <Button size="small" variant="outlined" onClick={() => handleToggleOffer(offer._id)}>
                        {offer.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Tooltip title="Delete Offer">
                        <IconButton
                          size="small"
                          color="error"
                          aria-label="Delete offer"
                          onClick={() => setDeleteTarget(offer)}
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

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
      >
        <DialogTitle>Delete Offer?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete offer <strong>{deleteTarget?.code}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={confirmDeleteOffer} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerOffers;
