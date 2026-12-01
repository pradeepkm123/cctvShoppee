import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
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
  Typography,
} from '@mui/material';
import AdminApiAuthBanner, { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const INITIAL_FORM = {
  name: '',
  discountType: 'percentage',
  discountValue: '',
  targetType: 'product',
  productIds: [],
  category: '',
  startDate: '',
  endDate: '',
};

const ProductDiscounts = () => {
  const [discounts, setDiscounts] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [form, setForm] = useState(INITIAL_FORM);

  const loadData = useCallback(async () => {
    try {
      setAuthError('');
      const [discountRes, prodRes, catRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/discounts`, { headers: getAdminAuthHeaders() }),
        axios.get(`${API_URL}/api/products`),
        axios.get(`${API_URL}/api/categories`),
      ]);
      setDiscounts(discountRes.data?.discounts || []);
      setProducts(prodRes.data?.products || prodRes.data || []);
      setCategories(catRes.data?.categories || catRes.data || []);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      } else {
        setFeedback({
          type: 'error',
          text: error.response?.data?.message || 'Failed to load discounts',
        });
      }
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      await axios.post(`${API_URL}/api/admin/discounts`, form, {
        headers: getAdminAuthHeaders(),
      });
      setFeedback({ type: 'success', text: 'Product discount created successfully!' });
      setForm(INITIAL_FORM);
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

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Product Discounts
      </Typography>

      <AdminApiAuthBanner authError={authError} onAuthenticated={loadData} />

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
                  <FormControl fullWidth size="small">
                    <InputLabel>Select Products</InputLabel>
                    <Select
                      multiple
                      name="productIds"
                      value={form.productIds}
                      onChange={handleChange}
                      input={<OutlinedInput label="Select Products" />}
                    >
                      {products.map((prod) => (
                        <MenuItem key={prod._id} value={prod._id}>
                          {prod.name} (₹{prod.newPrice || prod.price || 0})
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
              <Grid item xs={12} md={4} sx={{ display: 'flex', alignItems: 'center' }}>
                <Button type="submit" variant="contained" disabled={loading} fullWidth>
                  {loading ? 'Saving...' : 'Create Discount'}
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
              <TableCell><strong>Target</strong></TableCell>
              <TableCell><strong>Ends</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell align="right"><strong>Action</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {discounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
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
                  <TableCell>{new Date(d.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Chip
                      label={d.isActive ? 'Active' : 'Inactive'}
                      color={d.isActive ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" variant="outlined" onClick={() => handleToggle(d._id)}>
                      {d.isActive ? 'Deactivate' : 'Activate'}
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

export default ProductDiscounts;
