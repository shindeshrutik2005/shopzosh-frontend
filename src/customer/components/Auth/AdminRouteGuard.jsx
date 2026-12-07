import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { getUserProfile } from '../../../Redux/Auth/Action';

const isAdminUser = (user) => {
  const role = user?.role || user?.Role || user?.authority || user?.authorities;
  if (Array.isArray(role)) return role.some((item) => String(item).toUpperCase().includes('ADMIN'));
  return String(role || '').toUpperCase().includes('ADMIN');
};

export default function AdminRouteGuard({ children }) {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));

  useEffect(() => {
    if (hasJwt && !auth.user && !auth.isLoading) {
      dispatch(getUserProfile());
    }
  }, [hasJwt, auth.user, auth.isLoading, dispatch]);

  if (!hasJwt) {
    return <Navigate to="/admin/login" replace />;
  }

  // Render children as soon as a user is available. Do not block on isLoading,
  // which can remain true if a profile request is superseded/duplicated.
  if (!auth.user) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAdminUser(auth.user)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
