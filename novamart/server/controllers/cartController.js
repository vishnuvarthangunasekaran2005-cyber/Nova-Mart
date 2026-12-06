const Cart = require('../models/Cart');
const Product = require('../models/Product');

const populateCart = (cart) =>
  cart.populate({ path: 'items.product', select: 'name price discount images stock category', populate: { path: 'category', select: 'name' } });

const formatCart = (cart) => {
  const items = (cart.items || []).filter((i) => i.product);
  const total = items.reduce((sum, item) => {
    const price = item.product.discount
      ? item.product.price * (1 - item.product.discount / 100)
      : item.product.price;
    return sum + price * item.quantity;
  }, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { _id: cart._id, items, total, itemCount };
};

// GET /api/cart
exports.getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
    await populateCart(cart);
    res.json({ success: true, cart: formatCart(cart) });
  } catch (err) {
    next(err);
  }
};

// POST /api/cart
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = null } = req.body;

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units available` });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const existing = cart.items.find(
      (i) => i.product.toString() === productId && i.variant === variant
    );

    if (existing) {
      const newQty = existing.quantity + parseInt(quantity);
      if (newQty > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} units available` });
      }
      existing.quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity: parseInt(quantity), variant });
    }

    await cart.save();
    await populateCart(cart);
    res.json({ success: true, cart: formatCart(cart) });
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/:itemId
exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    const product = await Product.findById(item.product);
    if (product && quantity > product.stock) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units available` });
    }

    if (quantity <= 0) {
      item.deleteOne();
    } else {
      item.quantity = parseInt(quantity);
    }

    await cart.save();
    await populateCart(cart);
    res.json({ success: true, cart: formatCart(cart) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/:itemId
exports.removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();
    await populateCart(cart);
    res.json({ success: true, cart: formatCart(cart) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart
exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, cart: { items: [], total: 0, itemCount: 0 } });
  } catch (err) {
    next(err);
  }
};
