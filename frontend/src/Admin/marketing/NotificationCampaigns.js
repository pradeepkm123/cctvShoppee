import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AdminApiAuthBanner, { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const NotificationCampaigns = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [sendToAll, setSendToAll] = useState(true);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'offer',
    redirectUrl: '/offers',
  });

  const loadCustomers = useCallback(async () => {
    try {
      setAuthError('');
      const res = await axios.get(`${API_URL}/api/admin/marketing/customers`, {
        params: { search },
        headers: getAdminAuthHeaders(),
      });
      setCustomers(res.data?.customers || []);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      }
    }
  }, [search]);

  useEffect(() => {
    if (!sendToAll) {
      loadCustomers();
    }
  }, [sendToAll, loadCustomers]);

  const toggleUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: '', text: '' });

    try {
      const res = await axios.post(
        `${API_URL}/api/notifications/admin/send`,
        {
          ...form,
          sendToAll,
          userIds: sendToAll ? [] : selectedUserIds,
        },
        { headers: getAdminAuthHeaders() }
      );

      setFeedback({
        type: 'success',
        text: `Live notification sent to ${res.data?.sentCount || 0} customer(s)!`,
      });
      setForm({ title: '', message: '', type: 'offer', redirectUrl: '/offers' });
      setSelectedUserIds([]);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      } else {
        setFeedback({
          type: 'error',
          text: error.response?.data?.message || 'Failed to send notification campaign',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Notification Campaigns (Real-Time Socket.IO)
      </Typography>

      <AdminApiAuthBanner authError={authError} onAuthenticated={loadCustomers} />

      {feedback.text && (
        <Alert severity={feedback.type || 'info'} sx={{ mb: 2 }}>
          {feedback.text}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Box component="form" onSubmit={handleSend}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Notification Title"
                  placeholder="e.g. Flash Sale Live Now!"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Notification Type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <MenuItem value="offer">Offer</MenuItem>
                  <MenuItem value="order">Order</MenuItem>
                  <MenuItem value="reward">Reward</MenuItem>
                  <MenuItem value="general">General</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Redirect URL"
                  placeholder="/offers"
                  value={form.redirectUrl}
                  onChange={(e) => setForm({ ...form, redirectUrl: e.target.value })}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  label="Message Body"
                  placeholder="Write your customer notification message..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={sendToAll}
                      onChange={(e) => setSendToAll(e.target.checked)}
                    />
                  }
                  label={
                    sendToAll
                      ? 'Broadcast to ALL registered customers'
                      : `Target Selected Customers (${selectedUserIds.length} selected)`
                  }
                />
              </Grid>

              {!sendToAll && (
                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Search customers by name, email, or mobile..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      sx={{ mb: 1 }}
                    />
                    <List dense sx={{ maxHeight: 200, overflowY: 'auto' }}>
                      {customers.map((c) => (
                        <ListItem button key={c._id} onClick={() => toggleUser(c._id)}>
                          <Checkbox
                            edge="start"
                            checked={selectedUserIds.includes(c._id)}
                            tabIndex={-1}
                            disableRipple
                          />
                          <ListItemText
                            primary={c.name}
                            secondary={`${c.email} • ${c.mobileNo}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Paper>
                </Grid>
              )}

              <Grid item xs={12}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? 'Dispatching...' : 'Send Live Notification'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default NotificationCampaigns;
