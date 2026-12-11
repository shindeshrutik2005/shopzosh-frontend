import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import AdminLayout from './AdminLayout';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Alert,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useOrderNotification } from '../../../context/OrderNotificationContext';

const NEXT_STATUS = {
  PENDING: 'PLACED',
  PLACED: 'CONFIRMED',
  CONFIRMED: 'SHIPPED',
  SHIPPED: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

const STATUS_ENDPOINT = {
  PLACED: '/placed',
  CONFIRMED: '/confirmed',
  SHIPPED: '/shipped',
  OUT_FOR_DELIVERY: '/out-for-delivery',
  DELIVERED: '/delivered',
};

const ALL_STATUSES = ['PENDING', 'PLACED', 'CONFIRMED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrdersManagement() {
  const dispatch = useDispatch();
  const [cancelledOrders, setCancelledOrders] = useState([]);
  const [cancelledLoading, setCancelledLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [dropdownStatus, setDropdownStatus] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');
  const [cancelledExpanded, setCancelledExpanded] = useState(false);
  const { 
    orders, 
    loading, 
    isNew, 
    markAsViewed, 
    initialized, 
    showOnlyNew,
    newCount,
  } = useOrderNotification();

  useEffect(() => {
    loadCancelledOrders();
  }, []);

  const loadCancelledOrders = async () => {
    try {
      setCancelledLoading(true);
      const res = await api.get('/api/orders/admin/cancelled');
      const data = res.data;
      const ordersArray = Array.isArray(data) ? data : (data?.content || []);
      setCancelledOrders(ordersArray);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load cancelled orders');
      setCancelledOrders([]);
    } finally {
      setCancelledLoading(false);
    }
  };

  const handleToggleCancelled = () => {
    const newExpanded = !cancelledExpanded;
    setCancelledExpanded(newExpanded);
  };

  const filteredOrders = useMemo(() => {
    let result = (Array.isArray(orders) ? orders : []).filter((o) => {
      const q = search.toLowerCase();
      return (
        String(o.orderId || o.id).includes(q) ||
        o.orderStatus?.toLowerCase().includes(q) ||
        o.user?.firstName?.toLowerCase().includes(q) ||
        o.user?.lastName?.toLowerCase().includes(q)
      );
    });

    if (showOnlyNew && initialized) {
      result = result.filter((o) => isNew(o.id));
    }

    return result;
  }, [orders, search, showOnlyNew, initialized, isNew]);

  const filteredCancelledOrders = useMemo(() => {
    return (Array.isArray(cancelledOrders) ? cancelledOrders : []).filter((o) => {
      const q = search.toLowerCase();
      return (
        String(o.orderId || o.id).includes(q) ||
        o.orderStatus?.toLowerCase().includes(q) ||
        o.user?.firstName?.toLowerCase().includes(q) ||
        o.user?.lastName?.toLowerCase().includes(q)
      );
    });
  }, [cancelledOrders, search]);

  const handleOpenStatusDropdown = (order) => {
    setEditingOrderId(order.id);
    setDropdownStatus(NEXT_STATUS[order.orderStatus] || '');
  };

  const handleCloseStatusDropdown = () => {
    setEditingOrderId(null);
    setDropdownStatus('');
  };

  const handleDropdownChange = (e) => {
    setDropdownStatus(e.target.value);
  };

  const handleSaveDropdownStatus = async () => {
    if (!editingOrderId) return;
    const order = orders.find((o) => o.id === editingOrderId);
    if (!order) return;

    const endpoint = STATUS_ENDPOINT[dropdownStatus];
    if (!endpoint) {
      setError(`Cannot update status to ${dropdownStatus} via this action.`);
      return;
    }

    setSubmitLoading(true);

    try {
      await api.put(`/api/orders/${editingOrderId}${endpoint}`);
      if (initialized && isNew(editingOrderId)) {
        markAsViewed(editingOrderId);
      }
      setSuccess(`Order status updated to ${dropdownStatus}.`);
      handleCloseStatusDropdown();
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to update order status');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/api/orders/admin/${id}/cancel`);
      await loadCancelledOrders();
      setSuccess('Order cancelled successfully.');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to cancel order');
    }
  };

  const handleRowClick = (orderId) => {
    if (initialized && isNew(orderId)) {
      markAsViewed(orderId);
    }
  };

  if (loading) return (
    <AdminLayout>
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    </AdminLayout>
  );
  if (error) return (
    <AdminLayout>
      <Box sx={{ p: 4 }}><Alert severity="error">{error}</Alert></Box>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Orders Management
          </Typography>
          {showOnlyNew && initialized && (
            <Typography variant="body2" sx={{ color: '#16A34A', fontWeight: 600 }}>
              Showing {filteredOrders.length} new order(s) only
            </Typography>
          )}
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <TextField
          fullWidth
          margin="normal"
          label="Search orders by ID, status, or customer name"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'right' }}>Total</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    {showOnlyNew ? 'No new orders found.' : 'No orders found.'}
                  </TableCell>
                </TableRow>
              )}
              {filteredOrders.map((o) => (
                <TableRow
                  key={o.id}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 }, cursor: 'pointer' }}
                  onClick={() => handleRowClick(o.id)}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {o.orderId || o.id}
                      {initialized && isNew(o.id) && (
                        <Chip
                          label="NEW"
                          size="small"
                          color="success"
                          variant="filled"
                          sx={{
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            height: 20,
                            '& .MuiChip-label': { padding: '0 6px' },
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {o.user?.firstName} {o.user?.lastName} ({o.user?.email})
                  </TableCell>
                    <TableCell align="center">
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        textTransform="lowercase"
                        sx={{
                          color:
                            o.orderStatus === 'PENDING' ? '#D97706'
                            : o.orderStatus === 'PLACED' ? '#2563EB'
                            : o.orderStatus === 'CONFIRMED' ? '#7C3AED'
                            : o.orderStatus === 'SHIPPED' ? '#0891B2'
                            : o.orderStatus === 'OUT_FOR_DELIVERY' ? '#6366F1'
                            : o.orderStatus === 'DELIVERED' ? '#16A34A'
                            : o.orderStatus === 'CANCELLED' ? '#DC2626'
                            : 'text.primary',
                        }}
                      >
                        {o.orderStatus || 'PENDING'}
                      </Typography>
                    </TableCell>
                  <TableCell align="right">₹{(o.totalDiscountedPrice || 0).toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <Box>
                      <Button
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenStatusDropdown(o);
                        }}
                        disabled={!NEXT_STATUS[o.orderStatus]}
                        sx={{
                          bgcolor: '#f8fafc',
                          color: '#4f46e5',
                          border: '1px solid',
                          borderColor: '#e2e8f0',
                          '&:hover': { bgcolor: '#f1f5f9' },
                          '&:disabled': { bgcolor: '#f3f4f6', color: '#9ca3af', borderColor: '#e5e7eb' },
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          minWidth: 110,
                          justifyContent: 'flex-start',
                        }}
                        startIcon={<ArrowDropDownIcon fontSize="small" />}
                      >
                        Update Status
                      </Button>
                        {editingOrderId === o.id && (
                          <TextField
                            fullWidth
                            margin="dense"
                            select
                            label="Next Status"
                            value={dropdownStatus}
                            onChange={handleDropdownChange}
                            disabled={submitLoading}
                            variant="outlined"
                            sx={{ mt: 0.5, minWidth: 150 }}
                            SelectProps={{
                              MenuProps: {
                                PaperProps: { sx: { maxHeight: 200, overflowY: 'auto' } },
                              },
                            }}
                          >
                            {ALL_STATUSES.map((status) => (
                              <MenuItem
                                key={status}
                                value={status}
                                sx={{ bgcolor: dropdownStatus === status ? '#eef2ff' : 'inherit' }}
                              >
                                {status === 'OUT_FOR_DELIVERY' ? 'Out for Delivery' : status.charAt(0) + status.slice(1).toLowerCase()}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                       {editingOrderId === o.id && (
                         <Box sx={{ mt: 0.5, display: 'flex', gap: 1 }}>
                           <Button
                             size="small"
                             onClick={(e) => {
                               e.stopPropagation();
                               handleSaveDropdownStatus();
                             }}
                             variant="contained"
                             sx={{ bgcolor: '#6b21a8', color: 'white', '&:hover': { bgcolor: '#5a189a' } }}
                             disabled={submitLoading}
                           >
                             {submitLoading ? 'Updating...' : 'Save'}
                           </Button>
                           <Button
                             size="small"
                             onClick={(e) => {
                               e.stopPropagation();
                               handleCloseStatusDropdown();
                             }}
                             sx={{ color: '#6b7280', '&:hover': { bgcolor: '#f3f4f6' } }}
                           >
                             Cancel
                           </Button>
                         </Box>
                       )}
                      {editingOrderId !== o.id && o.orderStatus !== 'CANCELLED' && (
                        <Button
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancel(o.id);
                          }}
                          sx={{ color: '#dc2626', '&:hover': { bgcolor: '#fef2f2' } }}
                        >
                          Cancel
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Accordion
          expanded={cancelledExpanded}
          onChange={handleToggleCancelled}
          sx={{ mt: 3, border: '1px solid', borderColor: '#fecaca', borderRadius: 2, overflow: 'hidden', bgcolor: '#fef2f2' }}
          square
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{ bgcolor: '#fef2f2', px: 3, py: 2, minHeight: 56 }}
            aria-controls="cancelled-orders-content"
            id="cancelled-orders-summary"
          >
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 1 }}>
              <span>Cancelled Orders</span>
              <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">{filteredCancelledOrders.length}</span>
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pb: 3, px: 3 }}>
            {cancelledLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={24} />
              </Box>
            ) : filteredCancelledOrders.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No cancelled orders found.</p>
            ) : (
              <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
                <Table sx={{ minWidth: 1000 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#fef2f2' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Product(s)</TableCell>
                      <TableCell sx={{ fontWeight: 600, align: 'right' }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Payment Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Order Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Order Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Cancellation Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredCancelledOrders.map((o) => (
                      <TableRow key={o.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell>{o.orderId || o.id}</TableCell>
                        <TableCell>
                          {o.user?.firstName} {o.user?.lastName} ({o.user?.email})
                        </TableCell>
                        <TableCell>
                          {Array.isArray(o.orderItems) ? o.orderItems.map((item, idx) => (
                            <div key={`${item.id}-${idx}`} className="text-sm">
                              {item.product?.title || 'Product'} × {item.quantity ?? '—'}
                            </div>
                          )) : '—'}
                        </TableCell>
                        <TableCell align="right">₹{(o.totalDiscountedPrice || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            {o.paymentDetails?.status || 'PAID'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                            CANCELLED
                          </span>
                        </TableCell>
                        <TableCell>{o.orderDate ? new Date(o.orderDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</TableCell>
                        <TableCell>{o.cancelledAt ? new Date(o.cancelledAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            )}
          </AccordionDetails>
        </Accordion>
      </Box>
    </AdminLayout>
  );
}