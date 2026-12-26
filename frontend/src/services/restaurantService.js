import api from './api';

export const restaurantService = {
  listRestaurants: (params) => api.get('/restaurants/', { params }),
  getRestaurant: (id) => api.get(`/restaurants/${id}/`),
  getMenu: (id, params) => api.get(`/restaurants/${id}/menu/`, { params }),
  createRestaurant: (formData) => api.post('/restaurants/', formData),
  updateRestaurant: (id, formData) => api.patch(`/restaurants/${id}/`, formData),
  deleteRestaurant: (id) => api.delete(`/restaurants/${id}/`),
  listFoodCategories: () => api.get('/restaurants/food-categories/'),
  createFoodCategory: (payload) => api.post('/restaurants/food-categories/', payload),
  listFoodItems: (params) => api.get('/restaurants/food-items/', { params }),
  createFoodItem: (formData) => api.post('/restaurants/food-items/', formData),
  updateFoodItem: (id, formData) => api.patch(`/restaurants/food-items/${id}/`, formData),
  deleteFoodItem: (id) => api.delete(`/restaurants/food-items/${id}/`),
};
