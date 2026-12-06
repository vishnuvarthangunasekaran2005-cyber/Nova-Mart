const express = require('express');
const router = express.Router();
const { getCategories, getCategory } = require('../controllers/productController');

router.get('/', getCategories);
router.get('/:id', getCategory);

module.exports = router;
