const express = require('express');
const router = express.Router();
const { getProducts, getFeatured, getProduct, getRelated, getCategories, getCategory } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/featured', getFeatured);
router.get('/:id', getProduct);
router.get('/:id/related', getRelated);

module.exports = router;
