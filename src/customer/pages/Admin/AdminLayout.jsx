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
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory2';
import CategoryIcon from '@mui/icons-material/Category';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';

const adminMenuItems = [
  { name: 'Dashboard', path: '/admin', icon: <DashboardIcon /> },
  { name: 'Products', path: '/admin/products', icon: <ShoppingCartIcon /> },
  { name: 'Categories', path: '/admin/categories', icon: <CategoryIcon /> },
  { name: 'Orders', path: '/admin/orders', icon: <ShoppingCartIcon /> },
  { name: 'Customers', path: '/admin/customers', icon: <PeopleIcon /> },
  { name: 'Inventory', path: '/admin/inventory', icon: <InventoryIcon /> },
];

export default function AdminLayout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = auth.user || {};
  const role = user?.role || user?.Role || '';
  const isAdmin = String(role).toUpperCase().includes('ADMIN');
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));

  const handleDrawerToggle = () => {
    setMobileOpen((open) => !open);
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
    <Box sx={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: 260,
          flexShrink: 0,
          bgcolor: '#ffffff',
          borderRight: '1px solid #e5e7eb',
          position: 'fixed',
          height: '100vh',
          overflowY: 'auto',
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
                onClick={() => setMobileOpen(false)}
                sx={{
                  '&:hover': { bgcolor: '#f3f4f6' },
                  '&.Mui-selected': { bgcolor: '#eef2ff', color: '#6366f1' },
                }}
              >
                <ListItemIcon sx={{ color: '#6b7280', minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.name} sx={{ fontWeight: 500 }} />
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

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          p: 3,
          ml: '260px',
          width: 'calc(100% - 260px)',
          minHeight: '100vh',
          bgcolor: '#f8fafc',
        }}
      >
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton size="small" onClick={handleDrawerToggle} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {user?.firstName || 'Admin'} {user?.lastName || 'User'}
            </Typography>
          </Box>
          <Button
            onClick={handleLogout}
            sx={{ bgcolor: '#dc2626', color: 'white', '&:hover': { bgcolor: '#b91c1c' } }}
          >
            Logout
          </Button>
        </Toolbar>
        {children}
      </Box>
    </Box>
  );
}
