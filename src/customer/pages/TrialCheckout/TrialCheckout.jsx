import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useShop } from '../../../context/ShopContext';
import { useTryBag } from '../../../context/TryBagContext';
import { login as loginAction } from '../../../Redux/Auth/Action';
import { Button, TextField, Stepper, Step, StepLabel, Box, Typography, Alert, Chip, CircularProgress, Paper } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PaymentIcon from '@mui/icons-material/Payment';
import UserIcon from '@mui/icons-material/Person';
import { api } from '../../../config/apiConfig';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';
import { getProductDiscountPercentage } from '../../../utils/productPricing';

const STEPS = [
  'Login',
  'Review Products',
  'Delivery Details',
  'Payment',
];

export default function TrialCheckout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: allItems, loading: tryBagLoading, count: totalCount, groups, groupCount, removeFromTryBag } = useTryBag();
  const { toggleWishlist } = useShop();
  const auth = useSelector((state) => state.auth || {});
  const hasJwt = Boolean(auth.jwt || (typeof window !== 'undefined' && window.localStorage.getItem('jwt')));
  const [activeStep, setActiveStep] = useState(hasJwt ? 1 : 0);
  const [login, setLogin] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [deliveryError, setDeliveryError] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    landmark: '',
    deliveryInstructions: '',
  });
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const MAX_TRIAL_PRODUCTS = 5;

  // Determine group from query param
  const [groupParam, setGroupParam] = useState(null);
  const checkoutItems = React.useMemo(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const group = urlParams.get('group');
    if (group !== null && groups) {
      const g = groups.find(gr => gr.groupNumber === parseInt(group));
      return g ? g.items : [];
    }
    return allItems;
  }, [allItems, groups, groupParam]);

  const count = checkoutItems.length;

  useEffect(() => {
    setGroupParam(new URLSearchParams(window.location.search).get('group'));
  }, []);

  const updateField = (field, value) => {
    setDeliveryError('');
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLoginContinue = async (event) => {
    event.preventDefault();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.email);
    if (!emailValid) { setLoginError('Enter a valid email address.'); return; }
    if (login.password.length < 6) { setLoginError('Password must be at least 6 characters.'); return; }
    setLoginError('');
    const result = await dispatch(loginAction({ email: login.email.trim(), password: login.password }));
    if (result?.success) {
      setLogin({ email: login.email, password: '' });
      setActiveStep(1);
    } else {
      setLoginError(result?.error || 'Unable to sign in.');
    }
  };

  const handleBack = () => setActiveStep((prev) => Math.max(0, prev - 1));

  const handleContinue = () => setActiveStep((prev) => Math.min(3, prev + 1));

  const handleContinueToPayment = () => {
    if (validateDelivery()) {
      setActiveStep(3);
    }
  };

  const validateDelivery = () => {
    if (!/^[A-Za-z\s]{2,}$/.test(formData.fullName.trim())) {
      setDeliveryError('Enter a valid full name.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setDeliveryError('Enter a valid email address.');
      return false;
    }
    if (!/^\d{10}$/.test(formData.mobile.trim())) {
      setDeliveryError('Enter a valid 10-digit mobile number.');
      return false;
    }
    if (!formData.streetAddress.trim()) {
      setDeliveryError('Enter your street address.');
      return false;
    }
    if (!formData.city.trim()) {
      setDeliveryError('Enter your city.');
      return false;
    }
    if (!formData.state.trim()) {
      setDeliveryError('Enter your state.');
      return false;
    }
    if (!/^\d{6}$/.test(formData.zipCode.trim())) {
      setDeliveryError('Enter a valid 6-digit PIN code.');
      return false;
    }
    return true;
  };

  const handleCreateTrial = async () => {
    if (!validateDelivery()) return;
    if (count === 0) {
      setDeliveryError('No products in this group. Please add products first.');
      return;
    }
    setPaymentLoading(true);
    setPaymentError('');
    try {
      const jwt = localStorage.getItem('jwt');
      const response = await api.post(
        '/api/try-and-buy/checkout',
        {
          productIds: checkoutItems.map((item) => item.productId),
          sizes: checkoutItems.map((item) => item.size),
          deliveryAddress: {
            fullName: formData.fullName.trim(),
            email: formData.email.trim(),
            mobile: formData.mobile.trim(),
            streetAddress: formData.streetAddress.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            zipCode: formData.zipCode.trim(),
            landmark: formData.landmark.trim(),
            deliveryInstructions: formData.deliveryInstructions.trim(),
          },
        },
        { headers: { Authorization: jwt } },
      );
      const trialId = response.data.trialId || response.data.id;
      const paymentLinkUrl = response.data.paymentLinkUrl;
      if (paymentLinkUrl) {
        window.location.href = paymentLinkUrl;
      } else {
        navigate(`/trial/payment/${trialId}`);
      }
    } catch (err) {
      setPaymentError(err.response?.data?.message || err.message || 'Unable to create trial booking.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleRemove = async (productId, size) => {
    setPaymentError('');
    try {
      await removeFromTryBag(productId, size);
    } catch (err) {
      setPaymentError(err.message || 'Unable to remove item from Try Bag');
    }
  };

  const handleGoToProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  if (!hasJwt) {
    setActiveStep(0);
  }

  const stepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box sx={{ maxWidth: 400, mx: 'auto', py: 4 }}>
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 3 }}>
              Sign in for Trial Checkout
            </Typography>
            {hasJwt && (
              <>
                <Typography variant="body1" sx={{ mb: 3, color: 'text.secondary' }}>
                  Signed in as {auth.user?.email || 'customer'}.
                </Typography>
                <Button variant="contained" onClick={() => setActiveStep(1)} sx={{ bgcolor: '#9155fd' }}>
                  Continue to Review Products
                </Button>
              </>
            )}
            {!hasJwt && (
              <form onSubmit={handleLoginContinue} sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField fullWidth required label="Email" type="email" autoComplete="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
                <TextField fullWidth required label="Password" type="password" autoComplete="current-password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
                {loginError && <Typography variant="caption" color="error">{loginError}</Typography>}
                <Button type="submit" disabled={auth.isLoading} variant="contained" sx={{ bgcolor: '#9155fd', mt: 1 }}>
                  {auth.isLoading ? 'Signing in...' : 'Continue'}
                </Button>
              </form>
            )}
          </Box>
        );
      case 1:
        if (tryBagLoading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>;
        if (count === 0) {
          return (
            <Box sx={{ maxWidth: 500, mx: 'auto', py: 4, textAlign: 'center' }}>
              <RocketLaunchIcon sx={{ fontSize: 60, color: '#94a3b8', mb: 2 }} />
              <Typography variant="h6" component="h2" gutterBottom>Your Try Bag is empty</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Add products from product pages before starting trial checkout.
              </Typography>
              <Button variant="outlined" onClick={() => navigate('/')}>Explore Products</Button>
            </Box>
          );
        }
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto', py: 4 }}>
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 3 }}>
              Review Your Trial Products
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
              Exactly 5 products · Fixed trial fee ₹50
            </Typography>
            <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, p: 2, mb: 3 }}>
              {checkoutItems.map((item) => {
                if (!item) return null;
                return (
                  <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}>
                    <Box component="img" sx={{ width: 60, height: 60, objectFit: 'cover', bg: '#f8fafc' }} src={getProductImageUrl(item.productImageUrl || '')} alt={item.productName || 'Product image'} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PRODUCT_IMAGE_FALLBACK; }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography component="h6" variant="subtitle2" sx={{ mb: 0.5 }}>{item.productName || 'Product'}</Typography>
                    <Typography variant="caption" color="text.secondary">{item.productBrand || 'Brand'} · Size: {item.size}</Typography>
                  </Box>
                  <Box sx={{ ml: 'auto', minWidth: 120, textAlign: 'right' }}>
                    <Typography variant="body2" fontWeight="bold">₹{item.discountedPrice || item.price}</Typography>
                    <Button size="small" variant="text" color="error" onClick={() => handleRemove(item.productId, item.size)} startIcon={<DeleteIcon />}>Remove</Button>
                  </Box>
                </Box>
              )})}
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="subtitle2">Products ({count}/5)</Typography>
              <Typography variant="subtitle2" fontWeight="bold">{count}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="subtitle2">Trial fee</Typography>
              <Typography variant="subtitle2" fontWeight="bold">₹50</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button variant="outlined" onClick={handleBack} disabled={count === 0}>Back</Button>
              <Button variant="contained" onClick={handleContinue} disabled={count === 0} sx={{ bgcolor: '#9155fd' }}>Continue to Delivery</Button>
            </Box>
          </Box>
        );
      case 2:
        return (
          <Box sx={{ maxWidth: 600, mx: 'auto', py: 4 }}>
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 3 }}>
              Delivery Details
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3 }}>
              Enter where you want your trial products delivered.
            </Typography>
            <form onSubmit={(e) => e.preventDefault()} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField fullWidth required label="Full Name" value={formData.fullName} onChange={(e) => updateField('fullName', e.target.value)} sx={{ mb: 0.5 }} />
              <TextField fullWidth required label="Email" type="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} sx={{ mb: 0.5 }} />
              <TextField fullWidth required label="Mobile Number" type="tel" value={formData.mobile} onChange={(e) => updateField('mobile', e.target.value)} sx={{ mb: 0.5 }} />
              <TextField fullWidth required label="Street Address" multiline rows={2} value={formData.streetAddress} onChange={(e) => updateField('streetAddress', e.target.value)} sx={{ mb: 0.5 }} />
              <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                <TextField required label="City" flex={1} value={formData.city} onChange={(e) => updateField('city', e.target.value)} />
                <TextField required label="State" flex={1} value={formData.state} onChange={(e) => updateField('state', e.target.value)} />
              </Box>
              <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                <TextField required label="PIN Code" type="number" flex={1} value={formData.zipCode} onChange={(e) => updateField('zipCode', e.target.value)} />
                <TextField label="Landmark" flex={1} value={formData.landmark} onChange={(e) => updateField('landmark', e.target.value)} />
              </Box>
              <TextField label="Delivery Instructions" multiline rows={2} value={formData.deliveryInstructions} onChange={(e) => updateField('deliveryInstructions', e.target.value)} sx={{ mb: 1 }} />
              {deliveryError && <Typography variant="caption" color="error" sx={{ mb: 1 }}>{deliveryError}</Typography>}
              <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                <Button variant="outlined" onClick={handleBack}>Back</Button>
                <Button variant="contained" onClick={handleContinueToPayment} sx={{ bgcolor: '#9155fd' }}>Continue to Payment</Button>
              </Box>
            </form>
          </Box>
        );
      case 3:
        return (
          <Box sx={{ maxWidth: 500, mx: 'auto', py: 4, textAlign: 'center' }}>
            <Typography variant="h6" component="h2" gutterBottom sx={{ mb: 3 }}>
              Complete Trial Payment
            </Typography>
            <PaymentIcon sx={{ fontSize: 48, color: '#94a3b8', mb: 2 }} />
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Pay ₹50 Trial Fee
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3 }}>
              One-time fee to book your 5-product home trial.
            </Typography>
            <Box sx={{ border: 1, borderColor: 'divider', rounded: 1, p: 2, mb: 3 }}>
              <Typography variant="body2">Fixed trial fee</Typography>
              <Typography variant="h6" fontWeight="bold">₹50</Typography>
              <Typography variant="caption" color="text.secondary">Refundable if you cancel before dispatch</Typography>
            </Box>
            <Button variant="contained" fullWidth size="large" disabled={paymentLoading} onClick={handleCreateTrial} sx={{ bgcolor: '#9155fd', mt: 1, py: 2 }}>
              {paymentLoading ? 'Creating Trial Booking...' : 'Pay ₹50 & Confirm Trial'}
            </Button>
            {paymentError && <Alert severity="error">{paymentError}</Alert>}
            {deliveryError && <Alert severity="error">{deliveryError}</Alert>}
          </Box>
        );
      default:
        return null;
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" component="h1" gutterBottom>Trial Checkout</Typography>
        <Chip label={`Step ${activeStep + 1} of 4`} size="small" color="default" />
      </Box>
      <Stepper activeStep={activeStep} sx={{ width: '100%', mb: 4, '& .MuiStep-root': { minWidth: 0 } }}>
        {STEPS.map((label, index) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
      {stepContent()}
    </main>
  );
}
