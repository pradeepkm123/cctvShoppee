import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import AdminApiAuthBanner, { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const CampaignReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setAuthError('');
      const res = await axios.get(`${API_URL}/api/admin/marketing/summary`, {
        headers: getAdminAuthHeaders(),
      });
      setData(res.data);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const stats = data?.stats || {};

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Campaign &amp; Promotion Reports
      </Typography>

      <AdminApiAuthBanner authError={authError} onAuthenticated={loadReports} />

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Personalized Offer Assignments
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalAssignments ?? 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats.usedOffers ?? 0} redeemed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Total Notifications Delivered
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalNotifications ?? 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats.unreadNotifications ?? 0} currently unread
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary">
                    Notification Read Rate
                  </Typography>
                  <Typography variant="h4" fontWeight={700} color="primary">
                    {stats.readRate ?? 0}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Engagement across all users
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Typography variant="h6" fontWeight={600} sx={{ mb: 1.5 }}>
            Recent Personalized Offers
          </Typography>
          <TableContainer component={Paper} sx={{ borderRadius: 3, mb: 4 }}>
            <Table>
              <TableHead sx={{ backgroundColor: '#F9FAFB' }}>
                <TableRow>
                  <TableCell><strong>Title</strong></TableCell>
                  <TableCell><strong>Code</strong></TableCell>
                  <TableCell><strong>Target</strong></TableCell>
                  <TableCell><strong>Used</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(data?.recentOffers || []).map((offer) => (
                  <TableRow key={offer._id}>
                    <TableCell>{offer.title}</TableCell>
                    <TableCell><strong>{offer.code}</strong></TableCell>
                    <TableCell>{offer.targetType}</TableCell>
                    <TableCell>{offer.usedCount || 0}</TableCell>
                    <TableCell>
                      <Chip
                        label={offer.isActive ? 'Active' : 'Inactive'}
                        color={offer.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {(data?.recentOffers || []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                      No recent offers recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
};

export default CampaignReports;
