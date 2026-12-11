import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import {
  Box, Typography, Table, TableBody, TableCell, TableHead, TableRow,
  Paper, Button, TextField, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert, Grid, Chip, IconButton, Collapse,
  FormControl, InputLabel, Select, MenuItem, Avatar,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useTrialNotification } from '../../../context/TrialNotificationContext';
import AdminLayout from './AdminLayout';
import { getProductImageUrl } from '../../../utils/productImage';

const STATUS_COLORS = {
  OUT_FOR_TRIAL: { label: 'Out for Trial', color: '#f59e0b', bg: '#fffbeb' },
  COMPLETED: { label: 'Completed', color: '#16a34a', bg: '#ecfdf5' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: '#fef2f2' },
  REFUND_REQUESTED: { label: 'Refund Requested', color: '#f59e0b', bg: '#fffbeb' },
  REFUND_PROCESSING: { label: 'Refund Processing', color: '#f59e0b', bg: '#fffbeb' },
  REFUND_COMPLETED: { label: 'Refund Completed', color: '#16a34a', bg: '#ecfdf5' },
  REFUND_FAILED: { label: 'Refund Failed', color: '#ef4444', bg: '#fef2f2' },
};

export default function TryAndBuyManagement() {
  const dispatch = useDispatch();
  const { fetchTrialNotifications, markAsRead } = useTrialNotification();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));

  const [trials, setTrials] = useState([]);
  const [summary, setSummary] = useState({ newRequests: 0, ongoingTrials: 0, completedTrials: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [statusDialog, setStatusDialog] = useState({ open: false, trialId: null, currentStatus: '' });
  const [newStatus, setNewStatus] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [refundDialog, setRefundDialog] = useState({ open: false, trialId: null });
  const [refundReason, setRefundReason] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);

  useEffect(() => {
    if (!hasJwt) return;
    loadData();
  }, [dispatch, hasJwt]);

  const loadData = async () => {
    try {
      const jwt = localStorage.getItem('jwt');
        const [trialsRes, summaryRes] = await Promise.all([
        api.get('/api/admin/try-and-buy/trials', { headers: { Authorization: jwt } }),
        api.get('/api/admin/try-and-buy/summary', { headers: { Authorization: jwt } }),
      ]);
      setTrials(Array.isArray(trialsRes.data) ? trialsRes.data : trialsRes.data.content || []);
      setSummary(summaryRes.data || { newRequests: 0, ongoingTrials: 0, completedTrials: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load trial data.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (trialId, status) => {
    setStatusDialog({ open: false, trialId: null, currentStatus: '' });
    setStatusLoading(true);
    try {
      const jwt = localStorage.getItem('jwt');
      await api.post(`/api/admin/try-and-buy/trials/${trialId}/status`, { status: status }, {
        headers: { Authorization: jwt },
      });
      setTrials((prev) => prev.map((t) => (t.id === trialId ? { ...t, trialStatus: status, isRead: true } : t)));
      markAsRead(trialId);
      fetchTrialNotifications();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to update status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleApproveRefund = async (trialId) => {
    setRefundDialog({ open: false, trialId: null });
    setRefundLoading(true);
    try {
      const jwt = localStorage.getItem('jwt');
      await api.post(`/api/admin/try-and-buy/trials/${trialId}/refund/approve`, { refundReason }, {
        headers: { Authorization: jwt },
      });
      setTrials((prev) => prev.map((t) => (t.id === trialId ? { ...t, trialStatus: 'REFUND_COMPLETED' } : t)));
      fetchTrialNotifications();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to process refund.');
    } finally {
      setRefundLoading(false);
    }
  };

  const openStatusDialog = (trialId, currentStatus) => {
    setNewStatus(currentStatus);
    setStatusDialog({ open: true, trialId, currentStatus });
  };

  const openRefundDialog = (trialId) => {
    setRefundReason('');
    setRefundDialog({ open: true, trialId });
  };

  const statusOptions = (current) => {
    const transitions = {
      BOOKED: ['OUT_FOR_TRIAL', 'CANCELLED'],
      OUT_FOR_TRIAL: ['COMPLETED', 'REFUND_REQUESTED'],
      REFUND_REQUESTED: ['REFUND_PROCESSING'],
      REFUND_PROCESSING: ['REFUND_COMPLETED', 'REFUND_FAILED'],
    };
    return (transitions[current] || []).map((s) => ({
      value: s,
      label: STATUS_COLORS[s]?.label || s,
    }));
  };

  if (!hasJwt) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
        <Typography>Admin session required</Typography>
      </Box>
    );
  }

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>;
  }

  return (
    <AdminLayout>
      <Box component="main" sx={{ p: 3, minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
          Try &amp; Buy Management
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage trial bookings, update statuses, and process refunds.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bg: '#eef2ff' }}>
            <Box>
              <Typography variant="caption" color="text.secondary">New Bookings</Typography>
              <Typography variant="h4" fontWeight="bold" color="#2563eb">{summary.newRequests}</Typography>
            </Box>
            <Avatar sx={{ bgcolor: '#2563eb' }}>NB</Avatar>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bg: '#fffbeb' }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ongoing Trials</Typography>
              <Typography variant="h4" fontWeight="bold" color="#f59e0b">{summary.ongoingTrials}</Typography>
            </Box>
            <Avatar sx={{ bgcolor: '#f59e0b' }}>OT</Avatar>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bg: '#ecfdf5' }}>
            <Box>
              <Typography variant="caption" color="text.secondary">Completed</Typography>
              <Typography variant="h4" fontWeight="bold" color="#16a34a">{summary.completedTrials}</Typography>
            </Box>
            <Avatar sx={{ bgcolor: '#16a34a' }}>CD</Avatar>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, bg: 'white', p: 2, mb: 4 }}>
        <Typography variant="subtitle2" component="p" sx={{ mb: 2 }} fontWeight="bold">
          Trial Bookings
        </Typography>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '2px solid #e5e7eb' } }}>
                <TableCell sx={{ fontWeight: 600 }}>Trial ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Products</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Fee</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {trials.map((trial) => (
                <TableRow key={trial.id} sx={{ '& td': { borderBottom: '1px solid #f3f4f6' }, '&:last-child td': { borderBottom: 'none' } }}>
                  <TableCell sx={{ fontWeight: 500, fontFamily: 'monospace' }}>{trial.trialId}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>{trial.customerName?.charAt(0) || 'U'}</Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{trial.customerName || 'Unknown'}</Typography>
                        <Typography variant="caption" color="text.secondary">{trial.customerEmail || ''}</Typography>
                      </Box>
                      {!trial.isRead && (
                        <Chip label="NEW" size="small" color="error" sx={{ ml: 1 }} />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {Array.isArray(trial.items) ? trial.items.slice(0, 3).map((item) => (
                        <Chip key={item.id} label={item.productName || 'Product'} size="small" />
                      )) : []}
                      {Array.isArray(trial.items) && trial.items.length > 3 && (
                        <Chip label={`+${trial.items.length - 3} more`} size="small" color="default" />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={STATUS_COLORS[trial.trialStatus]?.label || trial.trialStatus}
                      size="small"
                      sx={{ color: '#fff', bgcolor: STATUS_COLORS[trial.trialStatus]?.color || '#6b7280' }}
                    />
                  </TableCell>
                  <TableCell>₹{trial.trialFee || 50}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton size="small" onClick={() => { markAsRead(trial.id); setExpandedId(expandedId === trial.id ? null : trial.id); }}>
                        <ExpandMoreIcon />
                      </IconButton>
                      {trial.trialStatus === 'REFUND_REQUESTED' && (
                        <IconButton size="small" color="error" onClick={() => openRefundDialog(trial.id)} title="Approve Refund">
                          <ChevronRightIcon />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {trials.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">No trial bookings found.</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {expandedId && trials.some((t) => t.id === expandedId) && (
              <TableBody>
                <TableRow>
                  <TableCell colSpan={6}>
                    <Collapse in={true} timeout="auto" unmountOnExit>
                      <Box sx={{ p: 2, border: 1, borderColor: 'divider', rounded: 1, bg: '#f9fafb', mt: 1 }}>
                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Delivery Address</Typography>
                        <Box sx={{ mb: 2 }}>
                          {trials.find((t) => t.id === expandedId)?.deliveryAddress && (
                            <Box sx={{ display: 'grid', gap: 1 }}>
                              <Typography variant="caption" color="text.secondary">{trials.find((t) => t.id === expandedId)?.deliveryAddress?.fullName}</Typography>
                              <Typography variant="caption" color="text.secondary">{trials.find((t) => t.id === expandedId)?.deliveryAddress?.streetAddress}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {trials.find((t) => t.id === expandedId)?.deliveryAddress?.city}, {trials.find((t) => t.id === expandedId)?.deliveryAddress?.state} - {trials.find((t) => t.id === expandedId)?.deliveryAddress?.zipCode}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">{trials.find((t) => t.id === expandedId)?.deliveryAddress?.mobile}</Typography>
                            </Box>
                          )}
                        </Box>
                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Products</Typography>
                        <Box sx={{ mb: 2 }}>
                          {trials.find((t) => t.id === expandedId)?.items?.map((item) => (
                            <Box key={item.id} sx={{ display: 'flex', gap: 2, mb: 1 }}>
                              <Box component="img" sx={{ width: 40, height: 40, objectFit: 'cover', bg: '#f3f4f6' }} src={getProductImageUrl(item.productImageUrl || '')} alt={item.productName || 'Product image'} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://via.placeholder.com/40'; }} />
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.productName || 'Product'}</Typography>
                                <Typography variant="caption" color="text.secondary">Size: {item.size} · ₹{item.discountedPrice || 0}</Typography>
                              </Box>
                            </Box>
                          )) || []}
                        </Box>
                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Payment Status</Typography>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" color="text.secondary">{trials.find((t) => t.id === expandedId)?.paymentStatus || 'PENDING'}</Typography>
                        </Box>
                        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Actions</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          {trials.find((t) => t.id === expandedId)?.trialStatus === 'BOOKED' && (
                            <>
                              <Button size="small" variant="outlined" onClick={() => openStatusDialog(expandedId, trials.find((t) => t.id === expandedId)?.trialStatus || '')}>
                                Mark Out for Trial
                              </Button>
                              <Button size="small" variant="outlined" color="error" onClick={() => openStatusDialog(expandedId, trials.find((t) => t.id === expandedId)?.trialStatus || '')}>
                                Cancel Trial
                              </Button>
                            </>
                          )}
                          {trials.find((t) => t.id === expandedId)?.trialStatus === 'OUT_FOR_TRIAL' && (
                            <Button size="small" variant="outlined" onClick={() => openStatusDialog(expandedId, trials.find((t) => t.id === expandedId)?.trialStatus || '')}>
                              Mark Completed
                            </Button>
                          )}
                          {trials.find((t) => t.id === expandedId)?.trialStatus === 'REFUND_REQUESTED' && (
                            <Button size="small" variant="outlined" color="error" onClick={() => openRefundDialog(expandedId)}>
                              Approve Refund
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </TableBody>
            )}
          </Table>
        </Box>
      </Box>

      <Dialog open={statusDialog.open} onClose={() => setStatusDialog({ open: false, trialId: null, currentStatus: '' })} maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Update Trial Status</DialogTitle>
        <DialogContent sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary">Current: {statusDialog.currentStatus}</Typography>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel id="status-select-label">New Status</InputLabel>
            <Select
              labelId="status-select-label"
              value={newStatus}
              label="New Status"
              onChange={(e) => setNewStatus(e.target.value)}
            >
              {statusOptions(statusDialog.currentStatus).map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between' }}>
          <Button onClick={() => setStatusDialog({ open: false, trialId: null, currentStatus: '' })}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!newStatus || statusLoading}
            onClick={() => handleUpdateStatus(statusDialog.trialId, newStatus)}
            sx={{ bgcolor: '#9155fd' }}
          >
            {statusLoading ? 'Updating...' : 'Update Status'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={refundDialog.open} onClose={() => setRefundDialog({ open: false, trialId: null })} maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Approve Refund</DialogTitle>
        <DialogContent sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="Refund Reason"
            multiline
            rows={3}
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between' }}>
          <Button onClick={() => setRefundDialog({ open: false, trialId: null })}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!refundReason.trim() || refundLoading}
            onClick={() => handleApproveRefund(refundDialog.trialId)}
            sx={{ bgcolor: '#9155fd' }}
          >
            {refundLoading ? 'Processing...' : 'Approve Refund'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  </AdminLayout>
  );
}