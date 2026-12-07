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
} from '@mui/material';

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
      c.mobile?.includes(q)
    );
  });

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
      <Box sx={{ p: 4 }}><Alert severity="error">{error}</Alert></Box>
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
          label="Search customers by name, email, or mobile"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Mobile</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'right' }}>Orders</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'right' }}>Total Spent</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No customers found.
                  </TableCell>
                </TableRow>
              )}
              {filteredCustomers.map((c) => (
                <TableRow key={c.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.firstName} {c.lastName}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.mobile || '-'}</TableCell>
                  <TableCell align="right">{c.orderCount || 0}</TableCell>
                  <TableCell align="right">₹{(c.totalSpent || 0).toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      onClick={() => handleViewOrders(c)}
                      sx={{ bgcolor: '#9155fd', color: 'white', '&:hover': { bgcolor: '#8045ed' } }}
                    >
                      View Orders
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
