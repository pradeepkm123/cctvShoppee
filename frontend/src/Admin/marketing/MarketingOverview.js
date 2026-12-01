import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
} from '@mui/material';
import {
  LocalOffer,
  ConfirmationNumber,
  CardGiftcard,
  NotificationsActive,
  Assessment,
} from '@mui/icons-material';
import AdminApiAuthBanner, { API_URL, getAdminAuthHeaders } from './AdminApiAuthBanner';

const MarketingOverview = ({ onNavigate }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadSummary = useCallback(async () => {
    try {
      setLoading(true);
      setAuthError('');
      const res = await axios.get(`${API_URL}/api/admin/marketing/summary`, {
        headers: getAdminAuthHeaders(),
      });
      setStats(res.data?.stats || {});
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setAuthError(error.response?.data?.message || 'Admin authorization required');
      } else {
        console.error('Marketing overview load error:', error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const cards = [
    {
      title: 'Product Discounts',
      value: stats?.activeDiscounts ?? 0,
      subtitle: `${stats?.totalDiscounts ?? 0} total configured`,
      icon: <LocalOffer sx={{ fontSize: 34, color: '#2563EB' }} />,
      bg: '#EFF6FF',
      target: 'ProductDiscounts',
      cta: 'Manage Discounts',
    },
    {
      title: 'Active Coupons',
      value: stats?.activeCoupons ?? 0,
      subtitle: `${stats?.totalCoupons ?? 0} total coupon codes`,
      icon: <ConfirmationNumber sx={{ fontSize: 34, color: '#16A34A' }} />,
      bg: '#F0FDF4',
      target: 'ManageCoupons',
      cta: 'Manage Coupons',
    },
    {
      title: 'Customer Offers',
      value: stats?.activeOffers ?? 0,
      subtitle: `${stats?.totalAssignments ?? 0} assigned to customers`,
      icon: <CardGiftcard sx={{ fontSize: 34, color: '#D97706' }} />,
      bg: '#FFFBEB',
      target: 'CustomerOffers',
      cta: 'Create Offer',
    },
    {
      title: 'Notifications Sent',
      value: stats?.totalNotifications ?? 0,
      subtitle: `${stats?.readRate ?? 0}% customer read rate`,
      icon: <NotificationsActive sx={{ fontSize: 34, color: '#7C3AED' }} />,
      bg: '#F5F3FF',
      target: 'NotificationCampaigns',
      cta: 'Send Campaign',
    },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Marketing &amp; Promotions Overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage product discounts, coupon codes, targeted customer offers, and real-time notifications.
          </Typography>
        </Box>
        {onNavigate && (
          <Button
            variant="outlined"
            startIcon={<Assessment />}
            onClick={() => onNavigate('CampaignReports')}
          >
            View Campaign Reports
          </Button>
        )}
      </Box>

      <AdminApiAuthBanner authError={authError} onAuthenticated={loadSummary} />

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {cards.map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item.title}>
              <Card sx={{ height: '100%', borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
                <CardContent>
                  <Box
                    sx={{
                      width: 54,
                      height: 54,
                      borderRadius: 2,
                      backgroundColor: item.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2,
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {item.title}
                  </Typography>
                  <Typography variant="h4" fontWeight={800} sx={{ my: 0.5 }}>
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                    {item.subtitle}
                  </Typography>
                  {onNavigate && (
                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      onClick={() => onNavigate(item.target)}
                    >
                      {item.cta}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default MarketingOverview;
