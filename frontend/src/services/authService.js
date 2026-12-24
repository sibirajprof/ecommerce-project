import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register/', payload),
  login: (payload) => api.post('/auth/login/', payload),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (payload) => api.patch('/auth/profile/', payload),
  listUsers: (params) => api.get('/auth/admin/users/', { params }),
  updateUser: (id, payload) => api.patch(`/auth/admin/users/${id}/`, payload),
};
