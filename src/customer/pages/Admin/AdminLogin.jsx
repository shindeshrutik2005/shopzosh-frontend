import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../../../Redux/Auth/Action';
import { Box, Typography, TextField, Button, CircularProgress } from '@mui/material';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((state) => state.auth || {});
  const isLoading = Boolean(auth.isLoading);

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submissionError, setSubmissionError] = useState('');

  const updateForm = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setSubmissionError('');
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email is required.';
    if (!form.password) next.password = 'Password is required.';
    if (form.email.trim() && !emailPattern.test(form.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmissionError('');
    const result = await dispatch(login({
      email: form.email.trim(),
      password: form.password,
    }));

    if (result?.success) {
      const user = result?.user || {};
      const role = user?.role || user?.Role || '';
      const isAdmin = String(role).toUpperCase().includes('ADMIN');

      if (!isAdmin) {
        dispatch({ type: 'LOGOUT' });
        localStorage.removeItem('jwt');
        setSubmissionError('Access denied. Admin account required.');
        return;
      }

      navigate('/admin', { replace: true });
    } else {
      setSubmissionError(result?.error || 'Unable to sign in as admin.');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
      <Box sx={{ width: '100%', maxWidth: 420, p: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, textAlign: 'center' }}>
          Admin Login
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', mb: 4 }}>
          ShopZosh Admin Panel
        </Typography>

        <form onSubmit={submit} noValidate>
          <TextField
            fullWidth
            required
            margin="normal"
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={updateForm('email')}
            error={Boolean(errors.email)}
            helperText={errors.email || ' '}
          />
          <TextField
            fullWidth
            required
            margin="normal"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={updateForm('password')}
            error={Boolean(errors.password)}
            helperText={errors.password || ' '}
          />
          {submissionError && (
            <p role="alert" sx={{ mt: 1, color: 'error.main', fontSize: '0.875rem' }}>
              {submissionError}
            </p>
          )}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isLoading}
            sx={{ mt: 3, py: 1.5, bgcolor: '#9155fd', '&:hover': { bgcolor: '#8045ed' } }}
          >
            {isLoading ? 'SIGNING IN...' : 'SIGN IN AS ADMIN'}
          </Button>
        </form>

        <Typography sx={{ mt: 3, textAlign: 'center', fontSize: '0.875rem', color: 'text.secondary' }}>
          Not an admin? <a href="/" sx={{ color: '#9155fd', fontWeight: 500 }} onClick={(e) => { e.preventDefault(); navigate('/', { replace: true }); }}>Go to Customer Site</a>
        </Typography>
      </Box>
    </Box>
  );
}
