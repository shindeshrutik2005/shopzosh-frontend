import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { api } from '../../../config/apiConfig';
import { Box, Typography, Alert, CircularProgress, Button, Chip, Paper, Divider } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';

export default function TrialSuccess() {
  const { trialId } = useParams();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasJwt || !trialId) return;
    const fetchTrial = async () => {
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await api.get(`/api/try-and-buy/trials/${trialId}`, {
          headers: { Authorization: jwt },
        });
        setTrial(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Unable to load trial details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTrial();
  }, [dispatch, hasJwt, trialId]);

  if (!hasJwt) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10 text-center">
        <Typography variant="h6" component="h2">Sign in required</Typography>
        <Button variant="contained" onClick={() => window.location.href = '/'} sx={{ bgcolor: '#9155fd', mt: 2 }}>Go to Home</Button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10">
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10 text-center">
        <Alert severity="error">{error}</Alert>
        <Button variant="contained" onClick={() => window.location.href = '/try-and-buy'} sx={{ bgcolor: '#9155fd', mt: 2 }}>Return to Try Bag</Button>
      </main>
    );
  }

  if (!trial) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10 text-center">
        <Typography variant="body1">Trial not found.</Typography>
      </main>
    );
  }

  const items = Array.isArray(trial.items) ? trial.items : [];
  const statusColor = {
    BOOKED: '#2563eb',
    OUT_FOR_TRIAL: '#f59e0b',
    COMPLETED: '#16a34a',
    CANCELLED: '#ef4444',
    REFUND_REQUESTED: '#f59e0b',
    REFUND_PROCESSING: '#f59e0b',
    REFUND_COMPLETED: '#16a34a',
    REFUND_FAILED: '#ef4444',
  }[trial.trialStatus] || '#6b7280';

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <CheckCircleIcon sx={{ fontSize: 32, color: '#22c55e' }} />
          <Typography variant="h5" component="h1" sx={{ flex: 1 }}>Trial Booking Confirmed!</Typography>
        </Box>

        <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, p: 3, mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Trial ID</Typography>
            <Typography variant="body2" fontWeight="bold" fontFamily="monospace">{trial.trialId}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Status</Typography>
            <Chip label={trial.trialStatus} size="small" sx={{ color: '#fff', bgcolor: statusColor }} />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Trial Fee</Typography>
            <Typography variant="body2" fontWeight="bold">₹{trial.trialFee}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Payment Status</Typography>
            <Typography variant="body2">{trial.paymentStatus || 'PENDING'}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">Booking Date</Typography>
            <Typography variant="body2">{new Date(trial.bookingDate).toLocaleDateString()}</Typography>
          </Box>
        </Box>

        <Typography variant="h6" component="h3" gutterBottom sx={{ mb: 2 }}>Trial Products ({items.length}/5)</Typography>
        <Box sx={{ display: 'grid', gap: 2, mb: 4 }}>
          {items.map((item) => (
            <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1, border: 1, borderColor: 'divider', rounded: 0.5 }}>
              <Box component="img" sx={{ width: 60, height: 60, objectFit: 'cover', bg: '#f8fafc' }} src={getProductImageUrl(item.productImageUrl || '')} alt={item.productName || 'Product image'} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PRODUCT_IMAGE_FALLBACK; }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography component="h6" variant="subtitle2" sx={{ mb: 0.5 }}>{item.productName || 'Product'}</Typography>
                <Typography variant="caption" color="text.secondary">{item.productBrand || 'Brand'} · Size: {item.size}</Typography>
              </Box>
              <Typography variant="body2" fontWeight="bold" textAlign="right" sx={{ minWidth: 80 }}>₹{item.discountedPrice || 0}</Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, p: 3, mb: 4 }}>
          <Typography variant="h6" component="h3" gutterBottom sx={{ mb: 2 }}>Delivery Address</Typography>
          <Box sx={{ display: 'grid', gap: 1 }}>
            <Typography variant="body2" fontWeight="bold">{trial.deliveryAddress?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">{trial.deliveryAddress?.streetAddress}</Typography>
            <Typography variant="body2" color="text.secondary">
              {trial.deliveryAddress?.city}, {trial.deliveryAddress?.state} - {trial.deliveryAddress?.zipCode}
            </Typography>
            <Typography variant="body2" color="text.secondary">{trial.deliveryAddress?.mobile}</Typography>
          </Box>
        </Box>

        <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, p: 3 }}>
          <Typography variant="h6" component="h3" gutterBottom sx={{ mb: 2 }}>What Happens Next</Typography>
          <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <LocalShippingIcon sx={{ fontSize: 32, color: '#2563eb', mb: 1 }} />
              <Typography variant="caption" color="text.secondary">Shipped</Typography>
              <Typography variant="body2" fontWeight="bold">Out for Trial</Typography>
            </Box>
            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <ScheduleIcon sx={{ fontSize: 32, color: '#f59e0b', mb: 1 }} />
              <Typography variant="caption" color="text.secondary">Trial Period</Typography>
              <Typography variant="body2" fontWeight="bold">7 Days</Typography>
            </Box>
            <Box sx={{ textAlign: 'center', flex: 1 }}>
              <CheckCircleIcon sx={{ fontSize: 32, color: '#16a34a', mb: 1 }} />
              <Typography variant="caption" color="text.secondary">Purchase</Typography>
              <Typography variant="body2" fontWeight="bold">Keep or Return</Typography>
            </Box>
          </Box>
          <Divider />
          <Box sx={{ textAlign: 'center' }}>
            <Button variant="outlined" fullWidth size="large" onClick={() => window.location.href = '/my-trials'}>Track My Trial</Button>
          </Box>
        </Box>
      </Box>
    </main>
  );
}