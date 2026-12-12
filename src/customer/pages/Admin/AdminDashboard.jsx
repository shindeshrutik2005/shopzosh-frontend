import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../../../config/apiConfig';
import AdminLayout from './AdminLayout';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Grid,
  Paper,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import RefreshIcon from '@mui/icons-material/Refresh';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import InventoryIcon from '@mui/icons-material/Inventory2';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const STATUS_COLORS = {
  PENDING: '#f97316',
  PLACED: '#3b82f6',
  CONFIRMED: '#a855f7',
  SHIPPED: '#06b6d4',
  OUT_FOR_DELIVERY: '#14b8a6',
  DELIVERED: '#22c55e',
  CANCELLED: '#ef4444',
};

const STATUS_LABELS = {
  PENDING: 'Pending',
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const formatCurrency = (value) => {
  if (value === null || value === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatNumber = (value) => {
  if (value === null || value === undefined) return '0';
  return new Intl.NumberFormat('en-IN').format(value);
};

const renderSummaryCard = (title, value, icon, color, subtitle) => (
  <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
    <Paper sx={{ p: 3, borderRadius: 2, height: '100%', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5, color: '#111827' }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box sx={{ bgcolor: `${color}25`, p: 1.5, borderRadius: 1.5 }}>
          <icon sx={{ color, fontSize: 28 }} />
        </Box>
      </Box>
    </Paper>
  </Grid>
);

const BarChartComponent = ({ data, color = '#9155fd' }) => {
  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">No sales data for this period</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
        Sales Performance
      </Typography>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical stroke="#e5e7eb" />
          <XAxis
            type="number"
            tickFormatter={formatCurrency}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={{ stroke: '#e5e7eb' }}
            tickLine={false}
          />
          <YAxis
            dataKey="label"
            type="category"
            width={80}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <RechartsTooltip
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            formatter={(value, name) => [formatCurrency(value), 'Sales']}
            labelFormatter={(label) => label}
          />
          <Bar
            dataKey="value"
            fill={color}
            radius={[0, 4, 4, 0]}
            maxBarSize={40}
            onMouseEnter={() => {}}
          >
            {data.map((entry, index) => (
              <Cell key={`bar-${index}`} fill={entry.value > 0 ? color : '#e5e7eb'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Paper>
  );
};

const LineChartComponent = ({ data, color = '#3b82f6' }) => {
  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">No order data for this period</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
        Order History
      </Typography>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={{ stroke: '#e5e7eb' }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatNumber}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <RechartsTooltip
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            formatter={(value) => [formatNumber(value), 'Orders']}
            labelFormatter={(label) => label}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: color }}
            activeDot={{ r: 6, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
};

const DonutChartComponent = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">No order status data for this period</Typography>
      </Paper>
    );
  }

  const totalOrders = data.reduce((sum, item) => sum + (item.count || 0), 0);

  return (
    <Paper sx={{ p: 3, borderRadius: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
        Order Status Overview
      </Typography>
      <Box sx={{ display: 'flex', height: 320, alignItems: 'center' }}>
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <ResponsiveContainer width={280} height={280}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={110}
                paddingAngle={2}
                dataKey="count"
                nameKey="status"
                label={false}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <Box sx={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: '#111827' }}>
              {totalOrders}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Total Orders
            </Typography>
          </Box>
        </Box>
        <Box sx={{ flex: 1, pl: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, minWidth: 200 }}>
            {data.map((item) => (
              <Box key={item.status} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: item.color,
                    flexShrink: 0,
                  }}
                />
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#374151', whiteSpace: 'nowrap' }}>
                  {STATUS_LABELS[item.status] || item.status}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#111827', ml: 'auto', minWidth: 40, textAlign: 'right' }}>
                  {item.count}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

const RecentOrdersTable = ({ orders }) => {
  if (!orders || orders.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
        <Typography variant="body2" color="text.secondary">No orders for this period</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ borderRadius: 2 }}>
      <Box sx={{ p: 3, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Recent Orders
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {orders.length} order(s)
        </Typography>
      </Box>
      <TableContainer sx={{ maxHeight: 450, overflow: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Order ID</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Product Name</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
              <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Date & Time</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600, align: 'right', whiteSpace: 'nowrap' }}>Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order, index) => (
              <TableRow
                key={`${order.id}-${index}`}
                sx={{ '&:last-child td': { borderBottom: 0 }, '&:hover': { bgcolor: '#f8fafc' } }}
              >
                <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 500 }}>
                  {order.orderId?.slice(-8).toUpperCase()}
                </TableCell>
                <TableCell sx={{ fontWeight: 500, maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {order.productName}
                </TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell sx={{ whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                  {order.orderDate ? new Date(order.orderDate).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }) : '—'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={STATUS_LABELS[order.orderStatus] || order.orderStatus}
                    size="small"
                    sx={{
                      bgcolor: `${STATUS_COLORS[order.orderStatus] || '#6b7280'}15`,
                      color: STATUS_COLORS[order.orderStatus] || '#6b7280',
                      fontWeight: 600,
                      border: `1px solid ${STATUS_COLORS[order.orderStatus] || '#6b7280'}40`,
                    }}
                  />
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                  {formatCurrency(order.totalAmount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default function AdminDashboard() {
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('today');
  const [periodStats, setPeriodStats] = useState(null);

  useEffect(() => {
    if (!hasJwt) return;
    loadDashboardStats();
  }, [hasJwt]);

  useEffect(() => {
    if (!hasJwt) return;
    loadPeriodStats(period);
  }, [hasJwt, period]);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/admin/dashboard/stats');
      setStats(res.data);
      setError('');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const loadPeriodStats = async (selectedPeriod) => {
    try {
      const res = await api.get('/api/admin/dashboard/stats/period', { params: { period: selectedPeriod } });
      setPeriodStats(res.data);
      setError('');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load period stats');
    }
  };

  if (!hasJwt) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Sign in as an admin to access this page.
        </Typography>
      </Box>
    );
  }

  if (loading) {
    return (
      <AdminLayout>
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', height: '60vh' }}>
          <CircularProgress />
        </Box>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <Box sx={{ p: 4 }}>
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        </Box>
      </AdminLayout>
    );
  }

  const periodLabel = PERIOD_OPTIONS.find(p => p.value === period)?.label || period;

  return (
    <AdminLayout>
      <Box sx={{ p: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Admin Dashboard
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel id="period-label">Time Period</InputLabel>
            <Select
              labelId="period-label"
              value={period}
              label="Time Period"
              onChange={(e) => setPeriod(e.target.value)}
              sx={{ '& .MuiSelect-select': { paddingRight: 32 } }}
            >
              {PERIOD_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Tooltip title="Refresh data">
            <IconButton onClick={loadDashboardStats} disabled={loading} sx={{ color: '#9155fd' }}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          {stats && (
            <>
              {renderSummaryCard(
                'Total Sales',
                formatCurrency(stats.totalSales),
                TrendingUpIcon,
                '#10b981',
                'All time'
              )}
              {renderSummaryCard(
                'Total Orders',
                formatNumber(stats.totalOrders),
                ShoppingCartIcon,
                '#3b82f6',
                'All time'
              )}
              {renderSummaryCard(
                'Total Customers',
                formatNumber(stats.totalCustomers),
                PeopleIcon,
                '#a855f7',
                'Registered users'
              )}
              {renderSummaryCard(
                'Total Products',
                formatNumber(stats.totalProducts),
                InventoryIcon,
                '#f59e0b',
                'In catalog'
              )}
            </>
          )}
        </Grid>
      </Box>

      {periodStats && (
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={3}>
            {renderSummaryCard(
              'Total Sales',
              formatCurrency(periodStats.periodTotalSales),
              TrendingUpIcon,
              '#10b981',
              periodLabel
            )}
            {renderSummaryCard(
              'Total Orders',
              formatNumber(periodStats.periodTotalOrders),
              ShoppingCartIcon,
              '#3b82f6',
              periodLabel
            )}
            {renderSummaryCard(
              'Delivered Orders',
              formatNumber(periodStats.periodDeliveredOrders),
              ShoppingCartIcon,
              '#22c55e',
              periodLabel
            )}
            {renderSummaryCard(
              'Try & Buy Trials',
              formatNumber(stats?.trialCount ?? periodStats?.trialCount ?? 0),
              LocalShippingIcon,
              '#9155fd',
              'All-time trial bookings'
            )}
          </Grid>
        </Box>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 6 }}>
            {periodStats && (
              <BarChartComponent data={periodStats.salesChartData} color="#9155fd" />
            )}
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            {periodStats && (
              <LineChartComponent data={periodStats.orderHistoryChartData} color="#3b82f6" />
            )}
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 6 }}>
            {periodStats && (
              <DonutChartComponent data={periodStats.orderStatusChartData} />
            )}
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            {periodStats && (
              <RecentOrdersTable orders={periodStats.recentOrdersDetailed} />
            )}
          </Grid>
        </Grid>
      </Box>
      </Box>
    </AdminLayout>
  );
}