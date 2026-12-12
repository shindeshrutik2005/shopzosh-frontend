import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import {
  Box, Typography, Alert, CircularProgress, Button, Chip, Paper, Divider,
  Collapse, Avatar, IconButton, List, ListItem, ListItemText, ListItemIcon,
  ExpandMoreIcon,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';

const TRIAL_STAGES = [
  { key: 'BOOKED', label: 'Booked', description: 'Trial booked and payment confirmed' },
  { key: 'OUT_FOR_TRIAL', label: 'Out for Trial', description: 'Products delivered for home trial' },
  { key: 'COMPLETED', label: 'Completed', description: 'Trial completed - products purchased or returned' },
  { key: 'CANCELLED', label: 'Cancelled', description: 'Trial cancelled before dispatch' },
];

export default function MyTrials() {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const [trials, setTrials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelLoading, setCancelLoading] = useState(new Set());
  const [expandedTrialId, setExpandedTrialId] = useState(null);

  useEffect(() => {
    if (!hasJwt) return;
    const fetchTrials = async () => {
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await api.get('/api/try-and-buy/trials', {
          headers: { Authorization: jwt },
        });
        setTrials(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Unable to load trials.');
      } finally {
        setLoading(false);
      }
    };
    fetchTrials();
  }, [dispatch, hasJwt]);

  const handleCancel = async (trialId) => {
    setCancelLoading((prev) => new Set(prev).add(trialId));
    try {
      const jwt = localStorage.getItem('jwt');
      await api.post(`/api/try-and-buy/trials/${trialId}/cancel`, {}, {
        headers: { Authorization: jwt },
      });
      setTrials((prev) => prev.map((t) => (t.id === trialId ? { ...t, trialStatus: 'CANCELLED' } : t)));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to cancel trial.');
    } finally {
      setCancelLoading((prev) => { const next = new Set(prev); next.delete(trialId); return next; });
    }
  };

  const handleToggleExpand = (trialId) => {
    setExpandedTrialId(expandedTrialId === trialId ? null : trialId);
  };

  const getStageIndex = (status) => TRIAL_STAGES.findIndex((s) => s.key === status);
  const currentStageIndex = (trial) => getStageIndex(trial.trialStatus);
  const stageColor = {
    BOOKED: '#2563eb',
    OUT_FOR_TRIAL: '#f59e0b',
    COMPLETED: '#16a34a',
    CANCELLED: '#ef4444',
  };

  if (!hasJwt) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10 text-center">
        <Typography variant="h6" component="h2">Sign in to view your trials</Typography>
        <Button variant="contained" onClick={() => window.location.href = '/'} sx={{ bgcolor: '#9155fd', mt: 2 }}>Go to Home</Button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="px-6 py-20 text-center"><CircularProgress /></main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10 text-center">
        <Alert severity="error">{error}</Alert>
        <Button variant="contained" onClick={() => window.location.href = '/try-and-buy'} sx={{ bgcolor: '#9155fd', mt: 2 }}>Go to Try Bag</Button>
      </main>
    );
  }

  if (trials.length === 0) {
    return (
      <main className="px-6 py-20 text-center">
        <RocketLaunchIcon sx={{ fontSize: 60, color: '#94a3b8', mb: 2 }} />
        <Typography variant="h2" component="h1" gutterBottom>No Trials Yet</Typography>
        <Typography variant="body1" color="text.secondary">
          Start your first home trial from any product page.
        </Typography>
        <Button variant="contained" onClick={() => window.location.href = '/'} className="mt-4 rounded-full bg-indigo-600 px-8 py-3 font-semibold text-white">
          Explore Products
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <Typography variant="h2" component="h1" gutterBottom sx={{ mb: 4 }}>My Trials</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {trials.map((trial) => {
          const items = Array.isArray(trial.items) ? trial.items : [];
          const cIdx = currentStageIndex(trial);
          const isExpanded = expandedTrialId === trial.id;
          return (
            <Paper key={trial.id} sx={{ p: 3, border: 1, borderColor: 'divider', rounded: 1, overflow: 'hidden' }}>
              {/* Collapsed header */}
              <Box
                sx={{
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: isExpanded ? 2 : 0,
                  pb: isExpanded ? 2 : 0,
                  borderBottom: isExpanded ? '1px solid #e5e7eb' : 'none',
                }}
                onClick={() => handleToggleExpand(trial.id)}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                  <Avatar sx={{ width: 36, height: 36, flexShrink: 0 }}>{trial.trialId?.charAt(2) || 'T'}</Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="h6" component="h3" sx={{ mb: 0.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {trial.trialId}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip
                        label={trial.trialStatus}
                        size="small"
                        sx={{
                          color: '#fff',
                          bgcolor: stageColor[trial.trialStatus] || '#6b7280',
                          fontWeight: 600,
                          border: isExpanded ? 'none' : '1px solid currentColor',
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                        Booking Date: {new Date(trial.bookingDate).toLocaleDateString('en-IN')}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 60 }}>
                    ₹{trial.trialFee || 50}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ minWidth: 60, textAlign: 'right' }}>
                    {items.length} product(s)
                  </Typography>
                  <IconButton size="small" sx={{ p: 0.5, ml: 1, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }} onClick={(e) => { e.stopPropagation(); handleToggleExpand(trial.id); }}>
                    <ExpandMoreIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Box>
              </Box>

              {isExpanded && (
                <Box>
                  <Divider sx={{ my: 2 }} />

                  {/* Cancel button */}
                  {trial.trialStatus === 'BOOKED' && (
                    <Box sx={{ mb: 3 }}>
                      {cancelLoading.has(trial.id) ? (
                        <CircularProgress size={20} />
                      ) : (
                        <Button size="small" variant="outlined" color="error" onClick={() => handleCancel(trial.id)} startIcon={<DeleteIcon />}>
                          Cancel Trial
                        </Button>
                      )}
                    </Box>
                  )}

                  {/* Products */}
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" component="p" sx={{ mb: 2 }}>Products ({items.length}/5)</Typography>
                    <Box sx={{ display: 'grid', gap: 1 }}>
                      {items.map((item) => (
                        <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
                          <Box component="img" sx={{ width: 48, height: 48, objectFit: 'cover', bg: '#f8fafc' }} src={getProductImageUrl(item.productImageUrl || '')} alt={item.productName || 'Product'} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PRODUCT_IMAGE_FALLBACK; }} />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography component="h6" variant="subtitle2" sx={{ mb: 0.2 }}>{item.productName || 'Product'}</Typography>
                            <Typography variant="caption" color="text.secondary">{item.productBrand || 'Brand'} · Size: {item.size}</Typography>
                          </Box>
                          <Typography variant="body2" fontWeight="bold" textAlign="right" sx={{ minWidth: 70 }}>₹{item.discountedPrice || 0}</Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>

                  {/* Delivery details */}
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" component="p" sx={{ mb: 2 }}>Delivery Details</Typography>
                    <Box sx={{ p: 2, border: 1, borderColor: 'divider', rounded: 0.5, bg: '#f8fafc' }}>
                      <List dense sx={{ mb: 1 }}>
                        <ListItem sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 30 }}><Avatar sx={{ width: 24, height: 24, bgcolor: '#e2e8f0', color: '#64748b' }}>P</Avatar></ListItemIcon>
                          <ListItemText primary={trial.deliveryAddress?.fullName || 'Not provided'} secondary={trial.deliveryAddress?.mobile || ''} />
                        </ListItem>
                        <ListItem sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 30 }}><Avatar sx={{ width: 24, height: 24, bgcolor: '#e2e8f0', color: '#64748b' }}>L</Avatar></ListItemIcon>
                          <ListItemText primary={trial.deliveryAddress?.streetAddress || ''} secondary={`${trial.deliveryAddress?.city}, ${trial.deliveryAddress?.state} - ${trial.deliveryAddress?.zipCode}`} />
                        </ListItem>
                        {trial.deliveryAddress?.landmark && (
                          <ListItem sx={{ py: 0.5 }}>
                            <ListItemText secondary={`Landmark: ${trial.deliveryAddress.landmark}`} />
                          </ListItem>
                        )}
                        {trial.deliveryAddress?.deliveryInstructions && (
                          <ListItem sx={{ py: 0.5 }}>
                            <ListItemText secondary={`Instructions: ${trial.deliveryAddress.deliveryInstructions}`} />
                          </ListItem>
                        )}
                      </List>
                    </Box>
                  </Box>

                  {/* Tracking Timeline */}
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" component="p" sx={{ mb: 2 }}>Tracking Timeline</Typography>
                    <Box sx={{ position: 'relative', pl: 4 }}>
                      <Box sx={{ position: 'absolute', left: 0, top: 2, bottom: 2, width: '2px', bg: '#e5e7eb' }} />
                      {TRIAL_STAGES.map((stage, idx) => {
                        const isCompleted = idx < cIdx;
                        const isCurrent = idx === cIdx;
                        const updateTime = trial.statusHistory
                          ?.filter(h => h.status === stage.key)
                          .map(h => h.updatedAt)
                          .sort()
                          .pop();
                        return (
                          <Box key={stage.key} sx={{ display: 'flex', alignItems: 'center', mb: 3, position: 'relative' }}>
                            {idx > 0 && (
                              <Box sx={{ position: 'absolute', left: -12, top: 12, bottom: -12, width: '2px', bg: isCompleted ? '#16a34a' : '#e5e7eb' }} />
                            )}
                            <Box sx={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              width: 32, height: 32, borderRadius: '50%', border: '2px solid',
                              borderColor: isCompleted ? '#16a34a' : isCurrent ? '#2563eb' : '#e5e7eb',
                              bg: isCompleted ? '#16a34a' : isCurrent ? '#2563eb' : '#fff',
                              zIndex: 1, mr: 2, flexShrink: 0,
                            }}>
                              {isCompleted && <CheckCircleIcon sx={{ fontSize: 16, color: '#fff' }} />}
                              {isCurrent && <LocalShippingIcon sx={{ fontSize: 16, color: '#fff' }} />}
                              {!isCompleted && !isCurrent && <Box sx={{ width: 10, height: 10, bg: '#9ca3af', borderRadius: '50%' }} />}
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
                                <Typography component="span" variant="body2" sx={{ fontWeight: isCompleted || isCurrent ? 'bold' : 'normal', color: isCompleted ? '#16a34a' : isCurrent ? '#2563eb' : '#6b7280' }}>
                                  {stage.label}
                                </Typography>
                                {updateTime && (
                                  <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                    {new Date(updateTime).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </Typography>
                                )}
                              </Box>
                              <Typography variant="caption" color="text.secondary">{stage.description}</Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  </Box>
                </Box>
              )}
            </Paper>
          );
        })}
      </Box>
    </main>
  );
}
