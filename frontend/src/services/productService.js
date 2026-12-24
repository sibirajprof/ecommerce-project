import api from './api';

export const productService = {
  listProducts: (params) => api.get('/products/', { params }),
  getProduct: (id) => api.get(`/products/${id}/`),
  createProduct: (formData) =>
    api.post('/products/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProduct: (id, formData) =>
    api.patch(`/products/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteProduct: (id) => api.delete(`/products/${id}/`),
  listCategories: () => api.get('/products/categories/'),
  createCategory: (payload) => api.post('/products/categories/', payload),
  deleteCategory: (id) => api.delete(`/products/categories/${id}/`),
};
