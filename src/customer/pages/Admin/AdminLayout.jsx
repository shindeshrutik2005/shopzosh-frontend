import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../../../Redux/Auth/Action';
import {
  Box,
  Toolbar,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Button,
  Badge,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CategoryIcon from '@mui/icons-material/Category';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useOrderNotification } from '../../../context/OrderNotificationContext';
import { useTrialNotification } from '../../../context/TrialNotificationContext';

const adminMenuItems = [
  { name: 'Dashboard', path: '/admin', icon: <DashboardIcon /> },
  { name: 'Products', path: '/admin/products', icon: <ShoppingCartIcon /> },
  { name: 'Categories', path: '/admin/categories', icon: <CategoryIcon /> },
  { name: 'Orders', path: '/admin/orders', icon: <ShoppingCartIcon /> },
  { name: 'Customers', path: '/admin/customers', icon: <PeopleIcon /> },
  { name: 'Inventory', path: '/admin/inventory', icon: <InventoryIcon /> },
  { name: 'Try & Buy', path: '/admin/try-and-buy', icon: <LocalShippingIcon /> },
];

export default function AdminLayout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { newCount, toggleNewFilter, showOnlyNew } = useOrderNotification();
  const { newCount: trialNewCount } = useTrialNotification();

  const user = auth.user || {};
  const role = user?.role || user?.Role || '';
  const isAdmin = String(role).toUpperCase().includes('ADMIN');
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));

  const handleDrawerToggle = () => {
    setSidebarOpen((open) => !open);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/admin/login', { replace: true });
  };

  if (!hasJwt) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Admin session required
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Please sign in as an admin to view this page.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/admin/login', { replace: true })}
            sx={{ bgcolor: '#9155fd', '&:hover': { bgcolor: '#8045ed' } }}
          >
            Go to Admin Login
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      {sidebarOpen && (
        <Box
          sx={{
            width: 260,
            flexShrink: 0,
            bgcolor: '#ffffff',
            borderRight: '1px solid #e5e7eb',
            position: 'fixed',
            height: '100vh',
            overflowY: 'auto',
            zIndex: 1200,
          }}
        >
          <Toolbar sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#9155fd' }}>
              ShopZosh Admin
            </Typography>
          </Toolbar>
          <List>
            {adminMenuItems.map((item) => (
              <ListItem key={item.name} sx={{ py: 1 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  sx={{
                    '&:hover': { bgcolor: '#f3f4f6' },
                    '&.Mui-selected': { bgcolor: '#eef2ff', color: '#6366f1' },
                  }}
                >
                  <ListItemIcon sx={{ color: '#6b7280', minWidth: 40 }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.name} sx={{ fontWeight: 500 }} />
                  {item.name === 'Orders' && newCount > 0 && (
                    <Badge
                      badgeContent={newCount}
                      color="error"
                      sx={{
                        ml: 'auto',
                        mr: 1,
                        '& .MuiBadge-badge': {
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          minWidth: 18,
                          height: 18,
                        },
                      }}
                    />
                  )}
                  {item.name === 'Try & Buy' && trialNewCount > 0 && (
                    <Badge
                      badgeContent={trialNewCount}
                      color="error"
                      sx={{
                        ml: 'auto',
                        mr: 1,
                        '& .MuiBadge-badge': {
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          minWidth: 18,
                          height: 18,
                        },
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider sx={{ my: 2 }} />
          <ListItem sx={{ py: 1, mx: 2 }}>
            <ListItemButton
              onClick={handleLogout}
              sx={{
                '&:hover': { bgcolor: '#fef2f2' },
                color: '#dc2626',
              }}
            >
              <ListItemIcon sx={{ color: '#dc2626', minWidth: 40 }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Logout" sx={{ fontWeight: 500, color: '#dc2626' }} />
            </ListItemButton>
          </ListItem>
        </Box>
      )}

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          p: 3,
          ml: sidebarOpen ? '260px' : 0,
          width: sidebarOpen ? 'calc(100% - 260px)' : '100%',
          minHeight: '100vh',
          bgcolor: '#f8fafc',
          transition: 'ml 0.2s ease, width 0.2s ease',
        }}
      >
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton size="small" onClick={handleDrawerToggle} sx={{ mr: 2 }} aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {user?.firstName || 'Admin'} {user?.lastName || 'User'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {newCount > 0 && (
              <IconButton
                onClick={toggleNewFilter}
                sx={{ color: showOnlyNew ? '#16A34A' : '#dc2626', p: 1 }}
                aria-label={showOnlyNew ? 'Show all orders' : `New orders: ${newCount}`}
              >
                <Badge badgeContent={newCount} color="error" overlap="circular">
                  <NotificationsIcon fontSize="medium" />
                </Badge>
              </IconButton>
            )}
            <Button
              onClick={handleLogout}
              sx={{ bgcolor: '#dc2626', color: 'white', '&:hover': { bgcolor: '#b91c1c' } }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
        {children}
      </Box>
    </Box>
  );
}
