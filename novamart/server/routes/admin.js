const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { upload, uploadLocal, isCloudinaryConfigured } = require('../config/cloudinary');
const admin = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// Dashboard
router.get('/stats', admin.getStats);

// Products
router.post('/products', admin.createProduct);
router.put('/products/:id', admin.updateProduct);
router.delete('/products/:id', admin.deleteProduct);
router.put('/products/:id/stock', admin.updateStock);
router.get('/inventory', admin.getInventory);

// Image upload — use Cloudinary if configured, otherwise memory storage
router.post(
  '/products/upload',
  (req, res, next) => {
    const uploader = isCloudinaryConfigured() ? upload : uploadLocal;
    uploader.single('image')(req, res, next);
  },
  admin.uploadProductImage
);

// Categories
router.post('/categories', admin.createCategory);
router.put('/categories/:id', admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);

// Orders
router.get('/orders', admin.getAllOrders);
router.put('/orders/:id/status', admin.updateOrderStatus);

// Users
router.get('/users', admin.getAllUsers);
router.put('/users/:id/role', admin.updateUserRole);
router.delete('/users/:id', admin.deleteUser);

// Coupons
router.get('/coupons', admin.getAllCoupons);
router.post('/coupons', admin.createCoupon);
router.put('/coupons/:id', admin.updateCoupon);
router.delete('/coupons/:id', admin.deleteCoupon);

module.exports = router;
