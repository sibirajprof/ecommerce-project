import api from './api';

export const orderService = {
  createOrder: (payload) => api.post('/orders/create/', payload),
  listMyOrders: (params) => api.get('/orders/', { params }),
  getOrder: (id) => api.get(`/orders/${id}/`),
  cancelOrder: (id) => api.post(`/orders/${id}/cancel/`),
  getAdminStats: () => api.get('/orders/admin/stats/'),
  listAllOrders: (params) => api.get('/orders/admin/all/', { params }),
  updateOrderStatus: (id, status) => api.patch(`/orders/admin/${id}/status/`, { status }),
};
