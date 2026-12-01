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
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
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

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...form,
        targetUsers: form.customerTargetType === 'specific_users' ? selectedUserIds : [],
      };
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
      setForm(INITIAL_FORM);
      setSelectedUserIds([]);
      await loadData();
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to create discount',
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
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
            Create Product / Category Discount
          </Typography>
          <Box component="form" onSubmit={handleCreate}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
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
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  name="discountValue"
                  label="Discount Value"
                  value={form.discountValue}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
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
              </Grid>

              {form.targetType === 'product' ? (
                <Grid item xs={12} sm={6} md={8}>
                  <FormControl fullWidth size="small" sx={{ minWidth: 240 }}>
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
                </Grid>
              ) : (
                <Grid item xs={12} sm={6} md={8}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    name="category"
                    label="Select Category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    sx={{ minWidth: 240 }}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat._id} value={cat.name}>
                        {cat.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              )}

              <Grid item xs={12} sm={6} md={4}>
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

              {form.customerTargetType === 'specific_users' && (
                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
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
                      <Typography variant="subtitle2">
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
                </Grid>
              )}

              <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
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
              </Grid>

              <Grid item xs={12} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? 'Creating & Sending...' : 'Create Discount & Send'}
                </Button>
              </Grid>
            </Grid>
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
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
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
                    </Box>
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

export default ProductDiscounts;
