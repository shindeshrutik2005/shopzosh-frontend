import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box, Button, Chip, CircularProgress, LinearProgress, Typography, Alert, Container, Dialog, DialogTitle, DialogContent, DialogActions, Collapse, IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PaymentIcon from '@mui/icons-material/Payment';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTryBag } from '../../../context/TryBagContext';
import { getProductImageUrl, PRODUCT_IMAGE_FALLBACK } from '../../../utils/productImage';

const MAX_TRIAL_PRODUCTS = 5;

export default function TryBagPage() {
  const navigate = useNavigate();
  const { items, loading, count, groups, groupCount, fetchTryBag, removeFromTryBag } = useTryBag();
  const user = useSelector((rootState) => rootState.auth?.user);
  const userId = user?.id;
  const [error, setError] = useState('');
  const [openGroup, setOpenGroup] = useState(null);
  const [expandedGroupIds, setExpandedGroupIds] = useState(new Set());

  const POPUP_SHOWN_KEY = `trybag_popup_shown_groups_${userId || 'guest'}`;

  useEffect(() => {
    fetchTryBag();
  }, [fetchTryBag]);

  useEffect(() => {
    if (!userId) return;
    const completeGroups = groups.filter(g => g.items.length === MAX_TRIAL_PRODUCTS);
    if (completeGroups.length === 0) return;
    const shownGroups = JSON.parse(localStorage.getItem(POPUP_SHOWN_KEY) || '[]');
    const unseenGroup = completeGroups.find(g => !shownGroups.includes(g.groupNumber));
    if (!unseenGroup) return;
    const updated = [...shownGroups, unseenGroup.groupNumber];
    localStorage.setItem(POPUP_SHOWN_KEY, JSON.stringify(updated));
    setOpenGroup(unseenGroup.groupNumber);
  }, [groups, userId, POPUP_SHOWN_KEY, MAX_TRIAL_PRODUCTS]);

  const handleRemove = async (productId, size) => {
    setError('');
    try {
      await removeFromTryBag(productId, size);
    } catch (err) {
      setError(err.message || 'Unable to remove item from Try Bag');
    }
  };

  const handleCheckoutGroup = (groupNumber, e) => {
    if (e) e.stopPropagation();
    setError('');
    navigate(`/trial/checkout?group=${groupNumber}`);
  };

  const handleGoToProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleToggleGroup = (groupNumber) => {
    const next = new Set(expandedGroupIds);
    if (next.has(groupNumber)) next.delete(groupNumber);
    else next.add(groupNumber);
    setExpandedGroupIds(next);
  };

  if (loading) {
    return (
      <main className="px-6 py-20 text-center">
        <CircularProgress />
      </main>
    );
  }

  if (count === 0) {
    return (
      <main className="px-6 py-20 text-center">
        <RocketLaunchIcon sx={{ fontSize: 60, color: '#94a3b8', mb: 2 }} />
        <Typography variant="h2" component="h1" gutterBottom>
          Your Try Bag is empty
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Add products from any product page to try them at home before you buy.
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/')}
          className="mt-4 rounded-full bg-indigo-600 px-8 py-3 font-semibold text-white"
        >
          Explore Products
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Try &amp; Buy
        </Typography>
        <Chip label={`${groupCount} group(s) · ${count} product(s) selected`} size="small" />
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Container maxWidth="lg">
        {groups.map((group) => {
          const isComplete = group.items.length === MAX_TRIAL_PRODUCTS;
          const remaining = MAX_TRIAL_PRODUCTS - group.items.length;
          const isExpanded = expandedGroupIds.has(group.groupNumber);
          return (
            <Box key={`group-${group.groupNumber}`} sx={{ mb: 4, border: 1, borderColor: 'divider', rounded: 1, p: 2, bg: 'white', overflow: 'hidden' }}>
              {/* Collapsible header */}
              <Box
                sx={{
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: isExpanded ? 2 : 0,
                  pb: isExpanded ? 2 : 0,
                  borderBottom: isExpanded ? '1px solid #e5e7eb' : 'none',
                }}
                onClick={() => handleToggleGroup(group.groupNumber)}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="subtitle2" component="h3" sx={{ fontWeight: 600, mb: 0, flexShrink: 0 }}>
                    Trial Group {group.groupNumber + 1}
                  </Typography>
                  <Chip label={`${group.items.length}/${MAX_TRIAL_PRODUCTS} selected`} size="small" color={isComplete ? 'success' : 'default'} sx={{ flexShrink: 0 }} />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                  {isComplete && (
                    <Button size="small" variant="contained" onClick={(e) => handleCheckoutGroup(group.groupNumber, e)} startIcon={<PaymentIcon />} sx={{ bgcolor: '#9155fd', color: 'white', fontWeight: 600 }}>
                      Checkout Group
                    </Button>
                  )}
                  <IconButton size="small" sx={{ p: 0.5, ml: 1 }} onClick={(e) => { e.stopPropagation(); handleToggleGroup(group.groupNumber); }}>
                    <ExpandMoreIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Box>
              </Box>

              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #e5e7eb' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Select up to {MAX_TRIAL_PRODUCTS} products to try at home before deciding what to keep.
                  </Typography>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((item) => {
                      if (!item) return null;
                      return (
                        <Box key={item.id} className="rounded-lg border overflow-hidden flex flex-col">
                          <Box
                            component="img"
                            sx={{ width: '100%', height: 180, objectFit: 'cover', bg: '#f8fafc' }}
                            src={getProductImageUrl(item.productImageUrl || '')}
                            alt={item.productName || 'Product image'}
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                            }}
                          />
                          <Box component="div" sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <Typography component="p" variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                              {item.productBrand || 'Brand'}
                            </Typography>
                            <Typography component="h3" variant="h6" sx={{ mb: 1 }}>
                              {item.productName || 'Product'}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                              <Chip label={`Size: ${item.size}`} size="small" color="default" />
                              <Chip label="In stock" size="small" color="success" />
                            </Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 2 }}>
                              ₹{item.discountedPrice || item.price}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                size="small"
                                variant="text"
                                color="error"
                                onClick={() => handleRemove(item.productId, item.size)}
                                startIcon={<DeleteIcon />}
                                sx={{ ml: 'auto' }}
                              >
                                Remove
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleGoToProduct(item.productId)}
                              >
                                View Details
                              </Button>
                            </Box>
                          </Box>
                        </Box>
                      );
                    })}
                  </div>
                  <Box sx={{ mt: 3, p: 2, border: 1, borderColor: 'divider', rounded: 0.5, bg: 'background.paper' }}>
                    <Typography variant="subtitle2" component="p" sx={{ color: 'text.secondary', mb: 1 }}>
                      Group Summary
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Products</Typography>
                      <Typography variant="body2">{group.items.length}/{MAX_TRIAL_PRODUCTS}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Trial fee</Typography>
                      <Typography variant="body2">₹50</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={Math.round((group.items.length / MAX_TRIAL_PRODUCTS) * 100)} sx={{ mb: 1, height: 4 }} />
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                      {isComplete ? 'Ready to checkout' : `Add ${remaining} more product(s) to proceed`}
                    </Typography>
                    {!isComplete && remaining > 0 && (
                      <Typography variant="caption" component="p" sx={{ color: '#9155fd', fontWeight: 500, mt: 1 }}>
                        Continue shopping to complete this group ({remaining} more needed)
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Container>

      <Dialog open={openGroup !== null} onClose={() => setOpenGroup(null)} maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Your Try &amp; Buy Group Is Complete!</DialogTitle>
        <DialogContent sx={{ mb: 2 }}>
          <Typography variant="body1">
            You have successfully added 5 products to your Try &amp; Buy group. Try all 5 products at home for just ₹50.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'space-between' }}>
          <Button variant="outlined" onClick={() => { setOpenGroup(null); }}>
            Continue Shopping
          </Button>
          <Button variant="contained" onClick={() => { setOpenGroup(null); handleCheckoutGroup(openGroup); }} sx={{ bgcolor: '#9155fd', color: 'white', fontWeight: 600 }}>
            Checkout Group
          </Button>
        </DialogActions>
      </Dialog>
    </main>
  );
}
