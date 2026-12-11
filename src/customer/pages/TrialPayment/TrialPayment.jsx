import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../../config/apiConfig';
import { Box, Typography, Alert, CircularProgress, Button, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import { useTryBag } from '../../../context/TryBagContext';

export default function TrialPayment() {
  const { trialId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { fetchTryBag } = useTryBag();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const query = new URLSearchParams(window.location.search);
  const paymentId = query.get('razorpay_payment_id') || '';
  const paymentLinkId = query.get('razorpay_payment_link_id') || '';
  const referenceId = query.get('razorpay_payment_link_reference_id') || '';
  const paymentLinkStatus = query.get('razorpay_payment_link_status') || '';
  const signature = query.get('razorpay_signature') || '';
  const hasCallback = Boolean(paymentId && paymentLinkId && referenceId && paymentLinkStatus && signature);
  const callbackKey = [trialId, paymentId, paymentLinkId, referenceId, paymentLinkStatus, signature].join('|');
  const requestedVerification = useRef('');

  const [status, setStatus] = useState('pending'); // pending, success, failed
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasJwt || !trialId) return;
    if (!hasCallback) {
      setStatus('failed');
      setError('Razorpay did not return a complete payment callback.');
      return;
    }
    if (requestedVerification.current === callbackKey) return;
    requestedVerification.current = callbackKey;

    const verifyPayment = async () => {
      setLoading(true);
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await api.post(
          '/api/try-and-buy/payment/verify',
          {
            razorpayPaymentId: paymentId,
            razorpayPaymentLinkId: paymentLinkId,
            razorpayPaymentLinkReferenceId: referenceId,
            razorpayPaymentLinkStatus: paymentLinkStatus,
            razorpaySignature: signature,
          },
          { headers: { Authorization: jwt } },
        );
        if (response.data?.success) {
          setStatus('success');
          fetchTryBag();
        } else {
          setStatus('failed');
          setError(response.data?.message || 'Payment verification failed.');
        }
      } catch (err) {
        setStatus('failed');
        setError(err.response?.data?.message || err.message || 'Unable to verify payment.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [dispatch, hasJwt, trialId, callbackKey, hasCallback, paymentId, paymentLinkId, referenceId, paymentLinkStatus, signature]);

  if (!hasJwt) {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10 text-center">
        <ErrorIcon sx={{ fontSize: 60, color: '#ef4444', mb: 2 }} />
        <Typography variant="h6" component="h2" gutterBottom>Sign in required</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Please sign in to verify your trial payment.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/')} sx={{ bgcolor: '#9155fd' }}>Go to Home</Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Paper sx={{ p: 4, mx: 'auto', maxWidth: 500, textAlign: 'center' }}>
        {status === 'pending' && (
          <>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant="body1" sx={{ mt: 2 }}>Verifying your payment...</Typography>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircleIcon sx={{ fontSize: 60, color: '#22c55e', mb: 2 }} />
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 1 }}>
              Payment Verified
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Your trial booking has been confirmed.
            </Typography>
            <Button variant="contained" onClick={() => navigate(`/trial/success/${trialId}`)} sx={{ bgcolor: '#9155fd', mt: 1 }}>
              View Trial Details
            </Button>
          </>
        )}
        {status === 'failed' && (
          <>
            <ErrorIcon sx={{ fontSize: 60, color: '#ef4444', mb: 2 }} />
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 1 }}>
              Payment Failed
            </Typography>
            {error && <Typography variant="body1" color="error" sx={{ mb: 3 }}>{error}</Typography>}
            <Button variant="outlined" onClick={() => navigate('/try-and-buy')}>Return to Try Bag</Button>
          </>
        )}
        {loading && status === 'pending' && (
          <Alert severity="info" sx={{ mt: 3 }}>
            Verifying payment with the server...
          </Alert>
        )}
      </Paper>
    </main>
  );
}