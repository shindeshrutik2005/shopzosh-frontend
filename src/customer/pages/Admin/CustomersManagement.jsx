import React, { useEffect, useState } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
} from '@mui/material';

const ROLE_LABELS = {
  ROLE_USER: 'Customer',
  ROLE_ADMIN: 'Admin',
};

const ROLE_COLORS = {
  ROLE_USER: '#3b82f6',
  ROLE_ADMIN: '#a855fd',
};

export default function CustomersManagement() {
  const dispatch = useDispatch();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/admin/customers');
      const data = res.data;
      // Ensure data is an array - handle both direct array and paginated response
      const customersArray = Array.isArray(data) ? data : (data?.content || []);
      setCustomers(customersArray);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load customers');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = (Array.isArray(customers) ? customers : []).filter((c) => {
    const q = search.toLowerCase();
    return (
      c.firstName?.toLowerCase().includes(q) ||
      c.lastName?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.mobile?.includes(q) ||
      c.role?.toLowerCase().includes(q)
    );
  });

  const isAdminAccount = (customer) => customer.role === 'ROLE_ADMIN';

  const handleViewOrders = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const res = await api.get(`/api/admin/customers/${customer.id}/orders`);
      const data = res.data;
      const ordersArray = Array.isArray(data) ? data : (data?.content || []);
      setCustomerOrders(ordersArray);
      setOpen(true);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load customer orders');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedCustomer(null);
    setCustomerOrders([]);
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
      <Box sx={{ p: 4 }}><Alert severity="error" onClose={() => setError('')}>{error}</Alert></Box>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Customers Management
          </Typography>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <TextField
          fullWidth
          margin="normal"
          label="Search by name, email, mobile, or role"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 1100 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, whiteSpace: 'nowrap' }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, minWidth: 180 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, minWidth: 220 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, minWidth: 140 }}>Mobile</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, minWidth: 120 }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, align: 'right', minWidth: 90 }}>Orders</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, align: 'right', minWidth: 140 }}>Total Spent</TableCell>
                <TableCell sx={{ fontWeight: 600, px: 3, py: 2, align: 'center', minWidth: 130 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ px: 3, py: 4, color: 'text.secondary' }}>
                    No accounts found.
                  </TableCell>
                </TableRow>
              )}
              {filteredCustomers.map((c) => (
                <TableRow key={c.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell sx={{ px: 3, py: 2, whiteSpace: 'nowrap', verticalAlign: 'middle' }}>{c.id}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, verticalAlign: 'middle' }}>{c.firstName} {c.lastName}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, verticalAlign: 'middle' }}>{c.email}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, verticalAlign: 'middle' }}>{c.mobile || '-'}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, verticalAlign: 'middle', display: 'flex', alignItems: 'center' }}>
                    <Chip
                      label={ROLE_LABELS[c.role] || c.role}
                      size="small"
                      sx={{
                        bgcolor: `${(ROLE_COLORS[c.role] || '#6b7280')}15`,
                        color: ROLE_COLORS[c.role] || '#6b7280',
                        fontWeight: 600,
                        border: `1px solid ${(ROLE_COLORS[c.role] || '#6b7280')}40`,
                        height: 28,
                        fontSize: '0.75rem',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ px: 3, py: 2, align: 'right', verticalAlign: 'middle' }}>{c.orderCount || 0}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, align: 'right', verticalAlign: 'middle' }}>₹{(c.totalSpent || 0).toFixed(2)}</TableCell>
                  <TableCell sx={{ px: 3, py: 2, align: 'center', verticalAlign: 'middle', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => handleViewOrders(c)}
                      sx={{
                        bgcolor: isAdminAccount(c) ? '#9ca3af' : '#9155fd',
                        color: 'white',
                        minWidth: 100,
                        height: 32,
                        '&:hover': {
                          bgcolor: isAdminAccount(c) ? '#6b7280' : '#8045ed',
                        },
                      }}
                    >
                      {isAdminAccount(c) ? 'Protected' : 'View Orders'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Customer Orders - {selectedCustomer?.firstName} {selectedCustomer?.lastName}
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            {customerOrders.length === 0 ? (
              <Typography sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                No orders found for this customer.
              </Typography>
            ) : (
              <Table sx={{ minWidth: 800 }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 600, align: 'right' }}>Total</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {customerOrders.map((o) => (
                    <TableRow key={o.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell>{o.orderId || o.id}</TableCell>
                      <TableCell>{o.orderStatus || 'PENDING'}</TableCell>
                      <TableCell align="right">₹{(o.totalDiscountedPrice || 0).toFixed(2)}</TableCell>
                      <TableCell>{o.orderDate || o.createAt || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleClose}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
}
