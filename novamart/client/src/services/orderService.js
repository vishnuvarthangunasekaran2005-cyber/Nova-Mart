import api from './api';

export const orderService = {
  placeOrder: (data) => api.post('/orders', data),
  getOrders: () => api.get('/orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),
  applyCoupon: (code, cartTotal) => api.post('/coupons/validate', { code, cartTotal }),
};
