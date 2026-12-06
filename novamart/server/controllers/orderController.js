const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// POST /api/orders — place order
exports.placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'demo', couponCode } = req.body;

    if (!shippingAddress?.fullName || !shippingAddress?.street || !shippingAddress?.city) {
      return res.status(400).json({ success: false, message: 'Shipping address is incomplete' });
    }

    // Load cart from DB — never trust frontend prices
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price discount stock images isActive',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Validate stock and build order items
    const orderItems = [];
    let itemsPrice = 0;

    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product ${item.product?._id} is unavailable` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for "${product.name}"` });
      }

      // Server-calculated price
      const price = product.discount
        ? parseFloat((product.price * (1 - product.discount / 100)).toFixed(2))
        : product.price;

      orderItems.push({
        product: product._id,
        name: product.name,
        price,
        quantity: item.quantity,
        image: product.images?.[0] || '',
      });

      itemsPrice += price * item.quantity;
    }

    itemsPrice = parseFloat(itemsPrice.toFixed(2));
    const shippingPrice = itemsPrice >= 50 ? 0 : 9.99;
    let discountAmount = 0;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      if (coupon) {
        const { valid, message } = coupon.isValid(req.user._id, itemsPrice);
        if (valid) {
          discountAmount = parseFloat(coupon.calculateDiscount(itemsPrice).toFixed(2));
          coupon.usageCount += 1;
          coupon.usedBy.push(req.user._id);
          await coupon.save();
        }
      }
    }

    const totalPrice = parseFloat(Math.max(0, itemsPrice + shippingPrice - discountAmount).toFixed(2));

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      discountAmount,
      totalPrice,
      couponCode: couponCode?.toUpperCase() || null,
      // Demo mode: mark as paid immediately
      isPaid: paymentMethod === 'demo',
      paidAt: paymentMethod === 'demo' ? new Date() : null,
    });

    // Deduct stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    await order.populate('user', 'name email');

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
      .populate('items.product', 'name images');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/cancel
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
