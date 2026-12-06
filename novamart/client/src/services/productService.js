import api from './api';

export const productService = {
  getProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  getFeatured: () => api.get('/products/featured'),
  getRelated: (id) => api.get(`/products/${id}/related`),
  getCategories: () => api.get('/categories'),
  getCategory: (id) => api.get(`/categories/${id}`),
  submitReview: (id, data) => api.post(`/reviews/${id}`, data),
  getReviews: (id) => api.get(`/reviews/${id}`),
};
