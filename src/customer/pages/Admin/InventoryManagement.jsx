import React, { useEffect, useState, useMemo } from 'react';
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
  Button,
  TextField,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Grid,
  Chip,
  IconButton,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PhotoIcon from '@mui/icons-material/Photo';

const STOCK_STATUS = {
  low: { label: 'Low Stock', color: '#dc2626', bg: '#fef2f2', min: 0, max: 10 },
  medium: { label: 'Medium Stock', color: '#f59e0b', bg: '#fffbeb', min: 11, max: 50 },
  high: { label: 'High Stock', color: '#10b981', bg: '#ecfdf5', min: 51, max: Infinity },
  out: { label: 'Out of Stock', color: '#6b7280', bg: '#f3f4f6', min: 0, max: 0 },
};

const getTotalStock = (item) => {
  if (item.sizes && item.sizes.length > 0) {
    return item.sizes.reduce((sum, size) => sum + (size.quantity || 0), 0);
  }
  return item.quantity || 0;
};

const getStockStatusKey = (totalStock) => {
  if (totalStock <= 0) return 'out';
  if (totalStock <= 10) return 'low';
  if (totalStock <= 50) return 'medium';
  return 'high';
};

const getStockStatus = (totalStock) => STOCK_STATUS[getStockStatusKey(totalStock)];

const sortSizes = (sizes) => {
  if (!sizes || sizes.length === 0) return [];
  const sizeOrder = { 'XS': 1, 'S': 2, 'M': 3, 'L': 4, 'XL': 5, 'XXL': 6, 'XXXL': 7, 'Free Size': 8 };
  return [...sizes].sort((a, b) => {
    const aNum = parseInt(a.name) || sizeOrder[a.name] || 99;
    const bNum = parseInt(b.name) || sizeOrder[b.name] || 99;
    return aNum - bNum;
  });
};

export default function InventoryManagement() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [parentCategoryFilter, setParentCategoryFilter] = useState('');
  const [childCategoryFilter, setChildCategoryFilter] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingSizeIdx, setEditingSizeIdx] = useState(-1);
  const [sizeQuantity, setSizeQuantity] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    loadInventory();
    loadCategories();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/admin/inventory');
      setInventory(res.data || []);
      setError('');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load inventory');
      setInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data || []);
    } catch (e) {
      console.error('Failed to load categories', e);
    }
  };

  const parentCategories = useMemo(() => {
    return categories.filter(c => c.level === 1);
  }, [categories]);

  const childCategories = useMemo(() => {
    if (!parentCategoryFilter) return [];
    return categories.filter(c => c.parentCategory?.id === parseInt(parentCategoryFilter) || c.parent_category_id === parseInt(parentCategoryFilter));
  }, [categories, parentCategoryFilter]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch = item.title?.toLowerCase().includes(q) ||
                           item.brand?.toLowerCase().includes(q) ||
                           String(item.productId).includes(q);
      
      const totalStock = getTotalStock(item);
      const statusKey = getStockStatusKey(totalStock);
      const matchesStatus = !stockStatusFilter || statusKey === stockStatusFilter;
      
      const itemCat = item.category;
      const matchesParent = !parentCategoryFilter || (itemCat && itemCat.parentId && String(itemCat.parentId) === parentCategoryFilter);
      const matchesChild = !childCategoryFilter || (itemCat && String(itemCat.id) === childCategoryFilter);
      
      return matchesSearch && matchesStatus && matchesParent && matchesChild;
    });
  }, [inventory, search, stockStatusFilter, parentCategoryFilter, childCategoryFilter]);

  const stockSummary = useMemo(() => {
    const summary = { low: 0, medium: 0, high: 0 };
    inventory.forEach((item) => {
      const totalStock = getTotalStock(item);
      const statusKey = getStockStatusKey(totalStock);
      if (statusKey === 'low') summary.low++;
      else if (statusKey === 'medium') summary.medium++;
      else if (statusKey === 'high') summary.high++;
    });
    return summary;
  }, [inventory]);

  const handleToggleExpand = (productId) => {
    setExpandedId(expandedId === productId ? null : productId);
  };

  const handleRowClick = (e, productId) => {
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
    handleToggleExpand(productId);
  };

  const handleOpenStockDialog = (productId, sizeIdx = -1) => {
    setEditingProductId(productId);
    setEditingSizeIdx(sizeIdx);
    if (sizeIdx >= 0) {
      const product = inventory.find(p => p.productId === productId);
      if (product?.sizes?.[sizeIdx]) {
        setSizeQuantity(String(product.sizes[sizeIdx].quantity));
      }
    } else {
      setSizeQuantity('');
    }
    setError('');
    setSuccess('');
  };

  const handleCloseDialog = () => {
    setEditingProductId(null);
    setEditingSizeIdx(-1);
    setSizeQuantity('');
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitLoading(true);

    try {
      const product = inventory.find(p => p.productId === editingProductId);
      const sizeName = editingSizeIdx >= 0 ? product?.sizes?.[editingSizeIdx]?.name : '';
      const quantity = parseInt(sizeQuantity, 10) || 0;
      
      if (quantity < 0) throw new Error('Quantity must be zero or positive');
      if (sizeName && !product?.sizes?.some(s => s.name === sizeName)) {
        throw new Error(`Size '${sizeName}' not found for this product`);
      }

      await api.put(`/api/admin/inventory/${editingProductId}/stock`, { sizeName, quantity });
      setSuccess('Stock updated successfully.');
      await loadInventory();
      handleCloseDialog();
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to update stock');
    } finally {
      setSubmitLoading(false);
    }
  };

  const renderSummaryCard = (key, count, status) => (
    <Grid size={{ xs: 12, sm: 4 }}>
      <Paper sx={{ p: 2, borderRadius: 2, bgcolor: status.bg, border: `1px solid ${status.color}40` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="caption" sx={{ color: status.color, fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
              {status.label}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, color: status.color, mt: 0.5 }}>
              {count}
            </Typography>
            <Typography variant="body2" sx={{ color: status.color, mt: 0.5 }}>
              {key === 'low' ? '0-10 units' : key === 'medium' ? '11-50 units' : '51+ units'}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Grid>
  );

  if (loading) return (
    <AdminLayout>
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    </AdminLayout>
  );
  if (error) return (
    <AdminLayout>
      <Box sx={{ p: 4 }}><Alert severity="error">{error}</Alert></Box>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Inventory Management
          </Typography>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            {renderSummaryCard('low', stockSummary.low, STOCK_STATUS.low)}
            {renderSummaryCard('medium', stockSummary.medium, STOCK_STATUS.medium)}
            {renderSummaryCard('high', stockSummary.high, STOCK_STATUS.high)}
          </Grid>
        </Box>

        <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            margin="normal"
            label="Search products by name, brand, or ID"
            variant="outlined"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ mb: 0, minWidth: 280, flex: 1 }}
          />
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="parent-category-label">Parent Category</InputLabel>
            <Select
              labelId="parent-category-label"
              value={parentCategoryFilter}
              label="Parent Category"
              onChange={(e) => { setParentCategoryFilter(e.target.value); setChildCategoryFilter(''); }}
            >
              <MenuItem value="">All Categories</MenuItem>
              {parentCategories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="child-category-label">Child Category</InputLabel>
            <Select
              labelId="child-category-label"
              value={childCategoryFilter}
              label="Child Category"
              onChange={(e) => setChildCategoryFilter(e.target.value)}
              disabled={!parentCategoryFilter}
            >
              <MenuItem value="">All Subcategories</MenuItem>
              {childCategories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id="stock-status-label">Stock Status</InputLabel>
            <Select
              labelId="stock-status-label"
              value={stockStatusFilter}
              label="Stock Status"
              onChange={(e) => setStockStatusFilter(e.target.value)}
            >
              <MenuItem value="">All Status</MenuItem>
              <MenuItem value="low">Low Stock (0-10)</MenuItem>
              <MenuItem value="medium">Medium Stock (11-50)</MenuItem>
              <MenuItem value="high">High Stock (51+)</MenuItem>
              <MenuItem value="out">Out of Stock</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 900, tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600, width: '80px', minWidth: '80px', whiteSpace: 'nowrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    Product ID
                  </Box>
                </TableCell>
                <TableCell sx={{ fontWeight: 600, width: '250px', minWidth: '200px' }}>Product Name</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '100px', minWidth: '100px', align: 'center' }}>Product Image</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '120px', minWidth: '100px', align: 'right' }}>Total Quantity</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '140px', minWidth: '120px', align: 'center' }}>Stock Status</TableCell>
                <TableCell sx={{ fontWeight: 600, width: '130px', minWidth: '110px', align: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInventory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {filteredInventory.map((item) => {
                const totalStock = getTotalStock(item);
                const status = getStockStatus(totalStock);
                const isExpanded = expandedId === item.productId;
                const sizes = sortSizes(item.sizes || []);
                const brand = item.brand || '—';
                const color = item.color || '—';

                return (
                  <React.Fragment key={item.productId}>
                    <TableRow
                      sx={{ 
                        '&:last-child td, &:last-child th': { border: 0 },
                        cursor: 'pointer',
                        bgcolor: isExpanded ? '#f8fafc' : 'transparent',
                      }}
                      onClick={(e) => handleRowClick(e, item.productId)}
                    >
                      <TableCell sx={{ width: '80px', minWidth: '80px', whiteSpace: 'nowrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); handleToggleExpand(item.productId); }}
                            aria-expanded={isExpanded}
                            aria-controls={`expand-${item.productId}`}
                            sx={{ p: 0.5, color: '#6b7280' }}
                          >
                            {isExpanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                          </IconButton>
                          <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                            {item.productId}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ width: '250px', minWidth: '200px' }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{item.title}</Typography>
                      </TableCell>
                      <TableCell sx={{ width: '100px', minWidth: '100px', align: 'center' }}>
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.title} 
                            sx={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 1 }}
                          />
                        ) : (
                          <Avatar sx={{ width: 50, height: 50, bgcolor: '#e5e7eb' }}>
                            <PhotoIcon fontSize="medium" />
                          </Avatar>
                        )}
                      </TableCell>
                      <TableCell sx={{ width: '120px', minWidth: '100px', align: 'right', fontWeight: 600, fontSize: '1.1rem' }}>
                        {totalStock}
                      </TableCell>
                      <TableCell sx={{ width: '140px', minWidth: '120px', align: 'center' }}>
                        <Chip
                          label={status.label}
                          size="small"
                          sx={{
                            bgcolor: status.bg,
                            color: status.color,
                            fontWeight: 600,
                            border: `1px solid ${status.color}40`,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ width: '130px', minWidth: '110px', align: 'center' }}>
                        <Button
                          size="small"
                          onClick={(e) => { e.stopPropagation(); handleOpenStockDialog(item.productId); }}
                          sx={{ bgcolor: '#9155fd', color: 'white', '&:hover': { bgcolor: '#8045ed' } }}
                        >
                          Update Stock
                        </Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={6} style={{ padding: 0, border: 'none' }}>
                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                          <Box sx={{ p: 3, bgcolor: '#fafafa', borderTop: '1px solid #e5e7eb' }}>
                            <Grid container spacing={3}>
                              <Grid size={{ xs: 12, md: 4 }}>
                                <Paper sx={{ p: 2, borderRadius: 1, variant: 'outlined', height: '100%' }}>
                                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#374151' }}>
                                    Size-wise Stock
                                  </Typography>
                                  {sizes.length === 0 ? (
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                      No size variants
                                    </Typography>
                                  ) : (
                                    <Table sx={{ minWidth: '100%' }} size="small">
                                      <TableHead>
                                        <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                          <TableCell sx={{ fontWeight: 600 }}>Size</TableCell>
                                          <TableCell sx={{ fontWeight: 600, align: 'center' }}>Available Qty</TableCell>
                                          <TableCell sx={{ fontWeight: 600, align: 'center' }}>Stock Status</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {sizes.map((size, idx) => (
                                          <TableRow key={`${item.productId}-size-${idx}`}>
                                            <TableCell sx={{ fontWeight: 500, fontFamily: 'monospace' }}>
                                              {size.name}
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                                              {size.quantity}
                                            </TableCell>
                                            <TableCell align="center">
                                              <Chip
                                                label={getStockStatus(size.quantity).label}
                                                size="small"
                                                sx={{
                                                  bgcolor: getStockStatus(size.quantity).bg,
                                                  color: getStockStatus(size.quantity).color,
                                                  fontWeight: 600,
                                                  border: `1px solid ${getStockStatus(size.quantity).color}40`,
                                                }}
                                              />
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  )}
                                </Paper>
                              </Grid>
                              <Grid size={{ xs: 12, md: 4 }}>
                                <Paper sx={{ p: 2, borderRadius: 1, variant: 'outlined', height: '100%' }}>
                                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#374151' }}>
                                    Brand-wise Stock
                                  </Typography>
                                  <Table sx={{ minWidth: '100%' }} size="small">
                                    <TableHead>
                                      <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                        <TableCell sx={{ fontWeight: 600 }}>Brand</TableCell>
                                        <TableCell sx={{ fontWeight: 600, align: 'center' }}>Available Qty</TableCell>
                                        <TableCell sx={{ fontWeight: 600, align: 'center' }}>Stock Status</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 500 }}>{brand}</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 600 }}>{totalStock}</TableCell>
                                        <TableCell align="center">
                                          <Chip
                                            label={status.label}
                                            size="small"
                                            sx={{
                                              bgcolor: status.bg,
                                              color: status.color,
                                              fontWeight: 600,
                                              border: `1px solid ${status.color}40`,
                                            }}
                                          />
                                        </TableCell>
                                      </TableRow>
                                    </TableBody>
                                  </Table>
                                </Paper>
                              </Grid>
                              <Grid size={{ xs: 12, md: 4 }}>
                                <Paper sx={{ p: 2, borderRadius: 1, variant: 'outlined', height: '100%' }}>
                                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#374151' }}>
                                    Color-wise Stock
                                  </Typography>
                                  <Table sx={{ minWidth: '100%' }} size="small">
                                    <TableHead>
                                      <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                        <TableCell sx={{ fontWeight: 600 }}>Color</TableCell>
                                        <TableCell sx={{ fontWeight: 600, align: 'center' }}>Available Qty</TableCell>
                                        <TableCell sx={{ fontWeight: 600, align: 'center' }}>Stock Status</TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      <TableRow>
                                        <TableCell sx={{ fontWeight: 500 }}>{color}</TableCell>
                                        <TableCell align="center" sx={{ fontWeight: 600 }}>{totalStock}</TableCell>
                                        <TableCell align="center">
                                          <Chip
                                            label={status.label}
                                            size="small"
                                            sx={{
                                              bgcolor: status.bg,
                                              color: status.color,
                                              fontWeight: 600,
                                              border: `1px solid ${status.color}40`,
                                            }}
                                          />
                                        </TableCell>
                                      </TableRow>
                                    </TableBody>
                                  </Table>
                                </Paper>
                              </Grid>
                            </Grid>
                            <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'flex-end' }}>
                              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                Total Quantity: <strong>{totalStock}</strong>
                              </Typography>
                            </Box>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </Paper>

        <Dialog open={editingProductId !== null} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Update Stock
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit} noValidate>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Product ID: {editingProductId}
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Size Name"
                    value={sizeQuantity ? inventory.find(p => p.productId === editingProductId)?.sizes?.[editingSizeIdx]?.name || '' : ''}
                    disabled
                    sx={{ mb: 1 }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Quantity"
                    value={sizeQuantity}
                    onChange={(e) => setSizeQuantity(e.target.value)}
                    inputProps={{ min: 0, step: 1 }}
                    required
                  />
                </Grid>
              </Grid>
              {error && (
                <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>
              )}
            </form>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              variant="contained"
              sx={{ bgcolor: '#9155fd', color: 'white', '&:hover': { bgcolor: '#8045ed' } }}
              disabled={submitLoading}
            >
              {submitLoading ? 'Updating...' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
}