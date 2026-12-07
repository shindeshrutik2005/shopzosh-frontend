import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const INITIAL_FORM = {
  sizeName: '',
  quantity: '0',
};

const getTotalStock = (item) => {
  if (item.sizes && item.sizes.length > 0) {
    return item.sizes.reduce((sum, size) => sum + (size.quantity || 0), 0);
  }
  return item.quantity || 0;
};

const getStockStatus = (totalStock) => {
  if (totalStock <= 10) return { label: 'Low', color: '#dc2626', bg: '#fef2f2', key: 'low' };
  if (totalStock <= 50) return { label: 'Medium', color: '#f59e0b', bg: '#fffbeb', key: 'medium' };
  return { label: 'High', color: '#10b981', bg: '#ecfdf5', key: 'high' };
};

const getPatternFit = (title, description) => {
  const text = `${title || ''} ${description || ''}`.toLowerCase();
  const patterns = [
    'slim fit', 'regular fit', 'skinny fit', 'tapered fit', 'straight fit', 'relaxed fit',
    'bootcut', 'flare', 'wide leg', 'jogger', 'boyfriend', 'girlfriend', 'mom fit',
    'high rise', 'mid rise', 'low rise', 'high waist', 'mid waist', 'low waist',
    'solid', 'striped', 'checked', 'plaid', 'printed', 'floral', 'geometric',
    'ribbed', 'plain', 'textured', 'embroidered', 'pleated', 'ruffled', 'wrap',
    'bodycon', 'a-line', 'fit and flare', 'maxi', 'mini', 'midi', 'shift', 'skater',
    'sheath', 'empire', 'drop waist', 'asymmetric', 'two piece', 'ethnic'
  ];
  for (const pattern of patterns) {
    if (text.includes(pattern)) {
      return pattern.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  return '—';
};

const getSizeWiseStockDisplay = (sizes) => {
  if (!sizes || sizes.length === 0) return '—';
  const sortedSizes = [...sizes].sort((a, b) => {
    const sizeOrder = { 'XS': 1, 'S': 2, 'M': 3, 'L': 4, 'XL': 5, 'XXL': 6, 'XXXL': 7, 'Free Size': 8 };
    const aNum = parseInt(a.name) || sizeOrder[a.name] || 99;
    const bNum = parseInt(b.name) || sizeOrder[b.name] || 99;
    return aNum - bNum;
  });
  return sortedSizes.map(s => `${s.name}:${s.quantity || 0}`).join(', ');
};

export default function InventoryManagement() {
  const dispatch = useDispatch();
  const [inventory, setInventory] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');
  const [lowOpen, setLowOpen] = useState(false);
  const [mediumOpen, setMediumOpen] = useState(false);
  const [highOpen, setHighOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [parentCategoryFilter, setParentCategoryFilter] = useState('');
  const [childCategoryFilter, setChildCategoryFilter] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('');

  useEffect(() => {
    loadInventory();
    loadCategories();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const [allRes, lowRes] = await Promise.all([
        api.get('/api/admin/inventory'),
        api.get('/api/admin/inventory/low-stock'),
      ]);
      setInventory(allRes.data || []);
      setLowStock(lowRes.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load inventory');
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
    return categories.filter(c => c.level === 1 && (c.name === 'Men' || c.name === 'Women'));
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
      const status = getStockStatus(totalStock);
      const matchesStatus = !stockStatusFilter || status.key === stockStatusFilter;
      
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
      const status = getStockStatus(totalStock);
      if (status.key === 'low') summary.low++;
      else if (status.key === 'medium') summary.medium++;
      else summary.high++;
    });
    return summary;
  }, [inventory]);

  const groupedByStatusAndCategory = useMemo(() => {
    const result = { low: {}, medium: {}, high: {} };
    inventory.forEach((item) => {
      const totalStock = getTotalStock(item);
      const status = getStockStatus(totalStock);
      const itemCat = item.category;
      let categoryKey = 'Uncategorized';
      let parentName = 'Uncategorized';
      let childName = 'Uncategorized';
      
      if (itemCat) {
        if (itemCat.parentName) {
          parentName = itemCat.parentName;
          childName = itemCat.name;
          categoryKey = `${parentName} > ${childName}`;
        } else if (itemCat.level === 1) {
          parentName = itemCat.name;
          childName = 'All';
          categoryKey = `${parentName} > All`;
        } else {
          childName = itemCat.name;
          categoryKey = `Uncategorized > ${childName}`;
        }
      }
      
      if (!result[status.key][categoryKey]) {
        result[status.key][categoryKey] = { 
          products: [], 
          totalStock: 0,
          parentName,
          childName
        };
      }
      result[status.key][categoryKey].products.push({ ...item, totalStock });
      result[status.key][categoryKey].totalStock += totalStock;
    });
    
    // Sort categories: parentName then childName
    const sortedResult = { low: {}, medium: {}, high: {} };
    ['low', 'medium', 'high'].forEach(key => {
      Object.entries(result[key])
        .sort((a, b) => {
          const aParent = a[1].parentName || '';
          const bParent = b[1].parentName || '';
          const aChild = a[1].childName || '';
          const bChild = b[1].childName || '';
          if (aParent !== bParent) return aParent.localeCompare(bParent);
          return aChild.localeCompare(bChild);
        })
        .forEach(([k, v]) => { sortedResult[key][k] = v; });
    });
    
    return sortedResult;
  }, [inventory]);

  const handleOpenStock = (product) => {
    setEditingProductId(product.productId);
    setForm(INITIAL_FORM);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProductId(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitLoading(true);

    try {
      const payload = {
        sizeName: form.sizeName || null,
        quantity: parseInt(form.quantity, 10) || 0,
      };

      await api.put(`/api/admin/inventory/${editingProductId}/stock`, payload);
      setSuccess('Stock updated successfully.');
      await loadInventory();
      handleClose();
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to update stock');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCategoryClick = (parentId, childId, statusKey) => {
    setParentCategoryFilter(parentId || '');
    setChildCategoryFilter(childId || '');
    setStockStatusFilter(statusKey);
    setLowOpen(false);
    setMediumOpen(false);
    setHighOpen(false);
  };

  const renderCategoryDropdown = (statusKey, categoryData, openState, setOpenState, statusColor) => {
    const categories = Object.entries(categoryData);
    if (categories.length === 0) return null;

    return (
      <Collapse in={openState} timeout="auto" unmountOnExit>
        <Box sx={{ mt: 1, borderTop: `1px solid ${statusColor}40`, pt: 1 }}>
          <List dense sx={{ px: 1, py: 0.5 }}>
            {categories.map(([categoryKey, data]) => {
              const parentId = data.products[0]?.category?.parentId || '';
              const childId = data.products[0]?.category?.id || '';
              const isParentLevel = data.childName === 'All';
              return (
                <Box key={categoryKey} sx={{ mb: 1 }}>
                  <ListItem
                    disablePadding
                    sx={{ px: 1, py: 0.5, borderRadius: 1, bgcolor: `${statusColor}10`, cursor: 'pointer' }}
                    onClick={() => handleCategoryClick(parentId, isParentLevel ? '' : childId, statusKey)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCategoryClick(parentId, isParentLevel ? '' : childId, statusKey); }}
                  >
                    <ListItemIcon sx={{ minWidth: 32, color: statusColor }}>
                      <ChevronRightIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 600, color: statusColor }}>
                          {data.parentName} {data.parentName !== data.childName && data.childName !== 'All' ? `> ${data.childName}` : ''}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {data.products.length} product(s) · Combined Stock: {data.totalStock}
                        </Typography>
                      }
                    />
                  </ListItem>
                </Box>
              );
            })}
          </List>
        </Box>
      </Collapse>
    );
  };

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
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper sx={{ p: 2, borderRadius: 2, bgcolor: '#fef2f2', border: '1px solid #fecaca' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#dc2626', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
                      Low Stock
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#dc2626', mt: 0.5 }}>
                      {stockSummary.low}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#991b1b', mt: 0.5 }}>
                      0-10 units
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="h4" sx={{ color: '#dc2626', fontWeight: 700 }}>{stockSummary.low}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => setLowOpen(!lowOpen)}
                      sx={{ color: '#dc2626', p: 0.5 }}
                      aria-expanded={lowOpen}
                      aria-controls="low-stock-dropdown"
                    >
                      {lowOpen ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    </IconButton>
                  </Box>
                </Box>
                {renderCategoryDropdown('low', groupedByStatusAndCategory.low, lowOpen, setLowOpen, '#dc2626')}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper sx={{ p: 2, borderRadius: 2, bgcolor: '#fffbeb', border: '1px solid #fde68a' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#f59e0b', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
                      Medium Stock
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#f59e0b', mt: 0.5 }}>
                      {stockSummary.medium}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#92400e', mt: 0.5 }}>
                      11-50 units
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="h4" sx={{ color: '#f59e0b', fontWeight: 700 }}>{stockSummary.medium}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => setMediumOpen(!mediumOpen)}
                      sx={{ color: '#f59e0b', p: 0.5 }}
                      aria-expanded={mediumOpen}
                      aria-controls="medium-stock-dropdown"
                    >
                      {mediumOpen ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    </IconButton>
                  </Box>
                </Box>
                {renderCategoryDropdown('medium', groupedByStatusAndCategory.medium, mediumOpen, setMediumOpen, '#f59e0b')}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper sx={{ p: 2, borderRadius: 2, bgcolor: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
                      High Stock
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#10b981', mt: 0.5 }}>
                      {stockSummary.high}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#065f46', mt: 0.5 }}>
                      51+ units
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="h4" sx={{ color: '#10b981', fontWeight: 700 }}>{stockSummary.high}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => setHighOpen(!highOpen)}
                      sx={{ color: '#10b981', p: 0.5 }}
                      aria-expanded={highOpen}
                      aria-controls="high-stock-dropdown"
                    >
                      {highOpen ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                    </IconButton>
                  </Box>
                </Box>
                {renderCategoryDropdown('high', groupedByStatusAndCategory.high, highOpen, setHighOpen, '#10b981')}
              </Paper>
            </Grid>
          </Grid>
        </Box>

        <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            margin="normal"
            label="Search products by name or brand"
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
              onChange={(e) => {
                setParentCategoryFilter(e.target.value);
                setChildCategoryFilter('');
              }}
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
              <MenuItem value="low">Low (0-10)</MenuItem>
              <MenuItem value="medium">Medium (11-50)</MenuItem>
              <MenuItem value="high">High (51+)</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>Product ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Brand</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Color</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Pattern / Fit</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Size-wise Stock</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'right' }}>Total Qty</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'center' }}>Stock Status</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInventory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {filteredInventory.map((item) => {
                const totalStock = getTotalStock(item);
                const status = getStockStatus(totalStock);
                const patternFit = getPatternFit(item.title, item.description);
                const sizeWiseStock = getSizeWiseStockDisplay(item.sizes);
                return (
                  <TableRow key={item.productId} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell>{item.productId}</TableCell>
                    <TableCell>{item.title}</TableCell>
                    <TableCell>{item.brand || '—'}</TableCell>
                    <TableCell>{item.color || '—'}</TableCell>
                    <TableCell>{patternFit}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{sizeWiseStock}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {totalStock}
                    </TableCell>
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
                    <TableCell align="center">
                      <Button
                        size="small"
                        onClick={() => handleOpenStock(item)}
                        sx={{ bgcolor: '#9155fd', color: 'white', '&:hover': { bgcolor: '#8045ed' } }}
                      >
                        Update Stock
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>

        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Size Name (e.g., M, L, XL)"
                    value={form.sizeName}
                    onChange={(e) => setForm({ ...form, sizeName: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Quantity"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                </Grid>
              </Grid>
              {error && (
                <Alert severity="error" sx={{ mt: 2, mb: 2 }}>{error}</Alert>
              )}
            </form>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              variant="contained"
              sx={{ bgcolor: '#9155fd', color: 'white', '&:hover': { bgcolor: '#8045ed' } }}
              disabled={submitLoading}
            >
              {submitLoading ? 'Updating...' : 'Update Stock'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
}