import api from './api';

export const restaurantService = {
  listRestaurants: (params) => api.get('/restaurants/', { params }),
  getRestaurant: (id) => api.get(`/restaurants/${id}/`),
  getMenu: (id, params) => api.get(`/restaurants/${id}/menu/`, { params }),
  createRestaurant: (formData) =>
    api.post('/restaurants/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateRestaurant: (id, formData) =>
    api.patch(`/restaurants/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteRestaurant: (id) => api.delete(`/restaurants/${id}/`),
  listFoodCategories: () => api.get('/restaurants/food-categories/'),
  createFoodCategory: (payload) => api.post('/restaurants/food-categories/', payload),
  listFoodItems: (params) => api.get('/restaurants/food-items/', { params }),
  createFoodItem: (formData) =>
    api.post('/restaurants/food-items/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateFoodItem: (id, formData) =>
    api.patch(`/restaurants/food-items/${id}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteFoodItem: (id) => api.delete(`/restaurants/food-items/${id}/`),
};
