import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import { Box, Typography, Table, TableBody, TableCell, TableHead, TableRow, CircularProgress } from '@mui/material';

export default function AdminDashboard() {
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasJwt) return;
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [pRes, oRes] = await Promise.all([
          api.get('/api/products?pageNumber=0&pageSize=20'),
          api.get('/api/orders/admin'),
        ]);
        if (!active) return;
        setProducts(pRes.data?.content || []);
        setOrders(Array.isArray(oRes.data) ? oRes.data : []);
      } catch (e) {
        if (active) setError(e?.response?.data?.message || e.message || 'Failed to load admin data');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [hasJwt]);

  if (!hasJwt) return <Typography sx={{ p: 4 }}>Sign in as an admin to access this page.</Typography>;
  if (loading) return <Box sx={{ p: 4 }}><CircularProgress /></Box>;
  if (error) return <Typography sx={{ p: 4 }} color="error">{error}</Typography>;

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>Admin Dashboard</Typography>
      <Typography variant="h6" sx={{ mb: 1 }}>Products ({products.length})</Typography>
      <Table size="small" sx={{ mb: 4 }}>
        <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Title</TableCell><TableCell>Price</TableCell><TableCell>Stock</TableCell></TableRow></TableHead>
        <TableBody>
          {products.map((p) => (
            <TableRow key={p.id}><TableCell>{p.id}</TableCell><TableCell>{p.title}</TableCell><TableCell>{p.price}</TableCell><TableCell>{p.quantity}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
      <Typography variant="h6" sx={{ mb: 1 }}>Orders ({orders.length})</Typography>
      <Table size="small">
        <TableHead><TableRow><TableCell>ID</TableCell><TableCell>Status</TableCell><TableCell>Total</TableCell></TableRow></TableHead>
        <TableBody>
          {orders.map((o) => (
            <TableRow key={o.id}><TableCell>{o.id}</TableCell><TableCell>{o.orderStatus}</TableCell><TableCell>{o.totalDiscountedPrice}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
