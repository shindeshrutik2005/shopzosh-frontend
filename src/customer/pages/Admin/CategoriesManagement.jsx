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
  name: '',
  parentCategoryId: '',
  level: '1',
};

export default function CategoriesManagement() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/categories');
      setCategories(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((c) => {
    const q = search.toLowerCase();
    return c.name?.toLowerCase().includes(q);
  });

  const handleOpen = (category = null) => {
    setEditingId(category ? category.id : null);
    setForm(category ? {
      name: category.name || '',
      parentCategoryId: category.parentCategory?.id || '',
      level: String(category.level || 1),
    } : INITIAL_FORM);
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
    setSubmitLoading(true);

    try {
      const payload = {
        name: form.name,
        parentCategory: form.parentCategoryId ? { id: form.parentCategoryId } : null,
      };

      if (editingId) {
        await api.put(`/api/categories/${editingId}`, payload);
        setSuccess('Category updated successfully.');
      } else {
        await api.post('/api/categories', payload);
        setSuccess('Category created successfully.');
      }
      await loadCategories();
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to save category');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.delete(`/api/categories/${id}`);
      await loadCategories();
      setSuccess('Category deleted successfully.');
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Failed to delete category');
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
            Categories Management
          </Typography>
          <Button
            variant="contained"
            sx={{ bgcolor: '#9155fd', '&:hover': { bgcolor: '#8045ed' } }}
            onClick={() => handleOpen()}
          >
            Add Category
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
          label="Search categories by name"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Level</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Parent Category</TableCell>
                <TableCell sx={{ fontWeight: 600, align: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    No categories found.
                  </TableCell>
                </TableRow>
              )}
              {filteredCategories.map((c) => (
                <TableRow key={c.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell align="center">{c.level || 1}</TableCell>
                  <TableCell align="center">{c.parentCategory?.name || '-'}</TableCell>
                  <TableCell align="center">
                    <Button size="small" onClick={() => handleOpen(c)}>Edit</Button>
                    <Button
                      size="small"
                      onClick={() => handleDelete(c.id)}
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
            {editingId ? 'Edit Category' : 'Add Category'}
          </DialogTitle>
          <DialogContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit} noValidate>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Category Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Parent Category ID (optional, leave empty for top-level)"
                    value={form.parentCategoryId}
                    onChange={(e) => setForm({ ...form, parentCategoryId: e.target.value })}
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
              {submitLoading ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminLayout>
  );
}
