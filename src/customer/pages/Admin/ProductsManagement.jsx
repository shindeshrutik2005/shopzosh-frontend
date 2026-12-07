import React, { useEffect, useState } from 'react';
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
} from '@mui/material';

const INITIAL_FORM = {
  title: '',
  description: '',
  price: '',
  discountedPrice: '',
  discountPersent: '',
  quantity: '',
  brand: '',
  color: '',
  imageUrl: '',
  topLavelCategory: '',
  secondLavelCategory: '',
  thirdLavelCategory: '',
  sizeName: '',
  sizeQuantity: '0',
};

export default function ProductsManagement() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');
  const [existingSizes, setExistingSizes] = useState([]);

  const getCategoryNames = (product) => {
    const category = product?.category || {};
    const second = category.parentCategory || {};
    const top = second.parentCategory || {};
    return {
      topLavelCategory: top.name || '',
      secondLavelCategory: second.name || '',
      thirdLavelCategory: category.name || '',
    };
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/products?pageNumber=0&pageSize=1000');
      const data = res.data?.content || res.data || [];
      setProducts(data);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.title?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q) ||
      String(p.id).includes(q)
    );
  });

  const handleOpen = (product = null) => {
    setEditingId(product ? product.id : null);
    if (product) {
      const names = getCategoryNames(product);
      const sizes = Array.isArray(product.size) ? product.size : [];
      setExistingSizes(sizes);
      setForm({
        title: product.title || '',
        description: product.description || '',
        price: product.price || '',
        discountedPrice: product.discountedPrice || '',
        discountPersent: product.discountPersent || '',
        quantity: product.quantity || '',
        brand: product.brand || '',
        color: product.color || '',
        imageUrl: product.imageUrl || '',
        topLavelCategory: names.topLavelCategory,
        secondLavelCategory: names.secondLavelCategory,
        thirdLavelCategory: names.thirdLavelCategory,
        sizeName: '',
        sizeQuantity: '0',
      });
    } else {
      setExistingSizes([]);
      setForm(INITIAL_FORM);
    }
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setForm(INITIAL_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!editingId) {
      if (!form.topLavelCategory.trim()
        || !form.secondLavelCategory.trim()
        || !form.thirdLavelCategory.trim()) {
        setError('Top, second and third level categories are required to create a product.');
        return;
      }
    }

    setSubmitLoading(true);

    try {
      const sizeMap = new Map();
      existingSizes.forEach((s) => {
        if (s && s.name) {
          sizeMap.set(String(s.name).toLowerCase(), { name: s.name, quantity: Number(s.quantity) || 0 });
        }
      });
      if (form.sizeName && form.sizeName.trim()) {
        sizeMap.set(form.sizeName.trim().toLowerCase(), {
          name: form.sizeName.trim(),
          quantity: parseInt(form.sizeQuantity, 10) || 0,
        });
      }
      const sizeArray = Array.from(sizeMap.values());

      const payload = {
        title: form.title,
        description: form.description,
        price: parseInt(form.price, 10) || 0,
        discountedPrice: parseInt(form.discountedPrice, 10) || 0,
        discountPersent: form.discountPersent ? parseInt(form.discountPersent, 10) : undefined,
        quantity: parseInt(form.quantity, 10) || 0,
        brand: form.brand,
        color: form.color,
        imageUrl: form.imageUrl,
        topLavelCategory: form.topLavelCategory,
        secondLavelCategory: form.secondLavelCategory,
        thirdLavelCategory: form.thirdLavelCategory,
        size: sizeArray,
      };

      if (editingId) {
        await api.put(`/api/products/${editingId}`, payload);
        setSuccess('Product updated successfully.');
      } else {
        await api.post('/api/products', payload);
        setSuccess('Product created successfully.');
      }
      await loadProducts();
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to save product');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/api/products/${id}`);
      await loadProducts();
      setSuccess('Product deleted successfully.');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to delete product');
    }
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
            Products Management
          </Typography>
          <Button
            variant="contained"
            sx={{ bgcolor: '#9155fd', '&:hover': { bgcolor: '#8045ed' } }}
            onClick={() => handleOpen()}
          >
            Add Product
          </Button>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <TextField
          fullWidth
          margin="normal"
          label="Search products by name, brand, or ID"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Image</TableCell>
                  <TableCell sx={{ fontWeight: 600, align: 'right' }}>Price</TableCell>
                  <TableCell sx={{ fontWeight: 600, align: 'right' }}>Discounted</TableCell>
                  <TableCell sx={{ fontWeight: 600, align: 'center' }}>Quantity</TableCell>
                  <TableCell sx={{ fontWeight: 600, align: 'center' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
            <TableBody>
              {filteredProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No products found.
                  </TableCell>
                </TableRow>
              )}
              {filteredProducts.map((p) => (
                <TableRow key={p.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.title}</TableCell>
                  <TableCell align="center">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.title}
                        style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 4 }}
                      />
                    ) : (
                      <span style={{ color: '#9ca3af' }}>No image</span>
                    )}
                  </TableCell>
                  <TableCell align="right">₹{(p.price || 0).toFixed(2)}</TableCell>
                  <TableCell align="right">₹{(p.discountedPrice || p.price || 0).toFixed(2)}</TableCell>
                  <TableCell align="center">{p.quantity || 0}</TableCell>
                  <TableCell align="center">
                    <Button size="small" onClick={() => handleOpen(p)}>Edit</Button>
                    <Button
                      size="small"
                      onClick={() => handleDelete(p.id)}
                      sx={{ color: '#dc2626', '&:hover': { bgcolor: '#fef2f2' } }}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            {editingId ? 'Edit Product' : 'Add Product'}
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit} noValidate>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Price (₹)"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Discounted Price (₹)"
                    value={form.discountedPrice}
                    onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Discount %"
                    value={form.discountPersent}
                    onChange={(e) => setForm({ ...form, discountPersent: e.target.value })}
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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Brand"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Color"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Image URL"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    label="Top Level Category"
                    value={form.topLavelCategory}
                    onChange={(e) => setForm({ ...form, topLavelCategory: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    label="Second Level Category"
                    value={form.secondLavelCategory}
                    onChange={(e) => setForm({ ...form, secondLavelCategory: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    label="Third Level Category"
                    value={form.thirdLavelCategory}
                    onChange={(e) => setForm({ ...form, thirdLavelCategory: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Size Name"
                    value={form.sizeName}
                    onChange={(e) => setForm({ ...form, sizeName: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Size Quantity"
                    value={form.sizeQuantity}
                    onChange={(e) => setForm({ ...form, sizeQuantity: e.target.value })}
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
              {submitLoading ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
}
