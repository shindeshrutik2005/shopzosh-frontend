import React, { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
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
  CircularProgress,
  Grid,
  Button,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const statColors = {
  totalSales: '#10b981',
  totalOrders: '#3b82f6',
  totalCustomers: '#8b5cf6',
  totalProducts: '#f59e0b',
};

const getTotalStock = (item) => {
  if (item.sizes && item.sizes.length > 0) {
    return item.sizes.reduce((sum, size) => sum + (size.quantity || 0), 0);
  }
  return item.quantity || 0;
};

const isLowStock = (item) => getTotalStock(item) <= 10 && getTotalStock(item) > 0;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lowStockExpanded, setLowStockExpanded] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const [statsRes, inventoryRes] = await Promise.all([
          api.get('/api/admin/dashboard/stats'),
          api.get('/api/admin/inventory'),
        ]);
        if (active) {
          setStats(statsRes.data);
          setInventory(inventoryRes.data || []);
        }
      } catch (e) {
        if (active) setError(e?.response?.data?.message || e.message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const lowStockCategories = useMemo(() => {
    const lowStockItems = inventory.filter(isLowStock);
    const grouped = {};
    
    lowStockItems.forEach((item) => {
      const cat = item.category;
      if (!cat) return;
      
      let parentName = 'Uncategorized';
      let childName = 'Uncategorized';
      
      if (cat.parentName) {
        parentName = cat.parentName;
        childName = cat.name;
      } else if (cat.level === 1) {
        parentName = cat.name;
        childName = 'All';
      } else {
        childName = cat.name;
      }
      
      const key = `${parentName} > ${childName}`;
      if (!grouped[key]) {
        grouped[key] = { parentName, childName, count: 0 };
      }
      grouped[key].count++;
    });
    
    return Object.entries(grouped)
      .map(([key, data]) => ({ key, ...data }))
      .sort((a, b) => {
        if (a.parentName !== b.parentName) return a.parentName.localeCompare(b.parentName);
        return a.childName.localeCompare(b.childName);
      });
  }, [inventory]);

  const displayCategories = lowStockExpanded ? lowStockCategories : lowStockCategories.slice(0, 10);
  const showMoreButton = lowStockCategories.length > 10;
  const s = stats || { totalOrders: 0, totalSales: 0, totalCustomers: 0, totalProducts: 0, monthlySales: [], recentOrders: [], recentProducts: [], lowStockProducts: [] };

  if (loading) return (
    <AdminLayout>
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    </AdminLayout>
  );
  if (error) return (
    <AdminLayout>
      <Box sx={{ p: 4 }}><Typography color="error">{error}</Typography></Box>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <Box sx={{ p: 0 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
          Admin Dashboard
        </Typography>

        {/* Stat Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                Total Sales
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: statColors.totalSales }}>
                ₹{s.totalSales?.toFixed(2) || '0.00'}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                Total Orders
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: statColors.totalOrders }}>
                {s.totalOrders || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                Total Customers
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: statColors.totalCustomers }}>
                {s.totalCustomers || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                Total Products
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, color: statColors.totalProducts }}>
                {s.totalProducts || 0}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Monthly Sales */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Monthly Sales Overview
          </Typography>
          <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Table sx={{ minWidth: 500 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Month</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">Sales</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(s.monthlySales || []).map((m) => (
                  <TableRow key={m.month}>
                    <TableCell>{m.month}</TableCell>
                    <TableCell align="right">₹{(m.sales || 0).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>

        {/* Recent Orders */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Recent Orders
          </Typography>
          <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(s.recentOrders || []).map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>{o.orderId || o.id}</TableCell>
                    <TableCell>{o.orderStatus || 'PENDING'}</TableCell>
                    <TableCell align="right">₹{(o.totalDiscountedPrice || 0).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>

        {/* Recent Products */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Recent Products
          </Typography>
          <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Table sx={{ minWidth: 700 }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Brand</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="left">Price</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">Stock</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(s.recentProducts || []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.title}</TableCell>
                    <TableCell>{p.brand || '-'}</TableCell>
                    <TableCell align="left">₹{(p.discountedPrice || p.price || 0).toFixed(2)}</TableCell>
                    <TableCell align="center">{p.quantity || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>

        {/* Low Stock Products */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Low Stock Products
          </Typography>
          <Paper sx={{ p: 3, borderRadius: 2, bgcolor: '#fef2f2', border: '1px solid #fecaca' }}>
            {lowStockCategories.length === 0 ? (
              <Typography sx={{ color: '#dc2626', textAlign: 'center', py: 3 }}>
                No low stock products.
              </Typography>
            ) : (
              <>
                <Collapse in={true} timeout="auto" unmountOnExit>
                  <List dense sx={{ px: 1, py: 0.5 }}>
                    {displayCategories.map((cat, index) => (
                      <Box key={cat.key} sx={{ mb: 1 }}>
                        <ListItem
                          disablePadding
                          sx={{ 
                            px: 1, 
                            py: 0.75, 
                            borderRadius: 1, 
                            bgcolor: '#fef2f2',
                            border: '1px solid #fecaca',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 32, color: '#dc2626' }}>
                            <ChevronRightIcon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#dc2626' }}>
                                {cat.parentName} {cat.parentName !== cat.childName && cat.childName !== 'All' ? ` > ${cat.childName}` : ''}
                              </Typography>
                            }
                            secondary={
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {cat.count} subcategory{cat.count !== 1 ? 's' : ''} with low stock
                              </Typography>
                            }
                          />
                        </ListItem>
                      </Box>
                    ))}
                  </List>
                </Collapse>
                {showMoreButton && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => setLowStockExpanded(!lowStockExpanded)}
                      startIcon={lowStockExpanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    >
                      {lowStockExpanded ? 'Show Less' : 'Show More'}
                    </Button>
                  </Box>
                )}
              </>
            )}
          </Paper>
        </Box>
      </Box>
    </AdminLayout>
  );
}
