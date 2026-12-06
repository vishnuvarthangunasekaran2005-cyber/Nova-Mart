const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const { isCloudinaryConfigured } = require('../config/cloudinary');

// ── Dashboard Stats ──────────────────────────────────────────────────────────

exports.getStats = async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [
      totalOrders, prevOrders,
      totalUsers, prevUsers,
      totalProducts,
      recentOrders,
      lowStock,
    ] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: monthStart } }),
      Order.countDocuments({ createdAt: { $gte: prevMonthStart, $lt: monthStart } }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: monthStart } }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: prevMonthStart, $lt: monthStart } }),
      Product.countDocuments({ isActive: true }),
      Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email').lean(),
      Product.find({ stock: { $lte: 10 }, isActive: true }).sort({ stock: 1 }).limit(10).lean(),
    ]);

    // Revenue
    const revAgg = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const prevRevAgg = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: prevMonthStart, $lt: monthStart } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    const revenue = revAgg[0]?.total || 0;
    const prevRevenue = prevRevAgg[0]?.total || 0;

    const pct = (curr, prev) =>
      prev === 0 ? (curr > 0 ? 100 : 0) : Math.round(((curr - prev) / prev) * 100);

    // Revenue chart (last 7 months)
    const months = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (6 - i));
      return { start: new Date(d.getFullYear(), d.getMonth(), 1), end: new Date(d.getFullYear(), d.getMonth() + 1, 0), month: d.toLocaleString('default', { month: 'short' }) };
    });

    const revenueChart = await Promise.all(
      months.map(async ({ start, end, month }) => {
        const agg = await Order.aggregate([
          { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: start, $lte: end } } },
          { $group: { _id: null, revenue: { $sum: '$totalPrice' } } },
        ]);
        return { month, revenue: Math.round(agg[0]?.revenue || 0) };
      })
    );

    // Orders by status
    const statusAgg = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const ordersByStatus = statusAgg.map((s) => ({ status: s._id, count: s.count }));

    // Total customers
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    res.json({
      success: true,
      revenue,
      orders: await Order.countDocuments(),
      customers: totalCustomers,
      products: totalProducts,
      revenueChange: pct(revenue, prevRevenue),
      ordersChange: pct(totalOrders, prevOrders),
      customersChange: pct(totalUsers, prevUsers),
      productsChange: 0,
      recentOrders,
      lowStock,
      revenueChart,
      ordersByStatus,
    });
  } catch (err) {
    next(err);
  }
};

// ── Products ─────────────────────────────────────────────────────────────────

exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await product.populate('category', 'name');
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category', 'name');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deactivated' });
  } catch (err) {
    next(err);
  }
};

exports.uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image file provided' });

    if (isCloudinaryConfigured()) {
      return res.json({ success: true, url: req.file.path });
    }

    // Fallback: return a placeholder URL
    res.json({ success: true, url: `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop` });
  } catch (err) {
    next(err);
  }
};

exports.updateStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    const product = await Product.findByIdAndUpdate(req.params.id, { stock: parseInt(stock) }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.getInventory = async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true }).populate('category', 'name').sort({ stock: 1 }).lean();
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

// ── Categories ───────────────────────────────────────────────────────────────

exports.createCategory = async (req, res, next) => {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json({ success: true, category: cat });
  } catch (err) {
    next(err);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category: cat });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Category deactivated' });
  } catch (err) {
    next(err);
  }
};

// ── Orders ───────────────────────────────────────────────────────────────────

exports.getAllOrders = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 50 } = req.query;
    const query = {};
    if (status) query.status = status;

    let orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    if (search) {
      orders = orders.filter((o) => o.user?.name?.toLowerCase().includes(search.toLowerCase()) || o.user?.email?.toLowerCase().includes(search.toLowerCase()));
    }

    res.json({ success: true, orders, total: orders.length });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const update = { status };
    if (status === 'delivered') {
      update.isDelivered = true;
      update.deliveredAt = new Date();
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true }).populate('user', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Restore stock on cancellation
    if (status === 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// ── Users ────────────────────────────────────────────────────────────────────

exports.getAllUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const users = await User.find(query).sort({ createdAt: -1 }).lean();
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ success: false, message: 'Cannot change your own role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'User deactivated' });
  } catch (err) {
    next(err);
  }
};

// ── Coupons ──────────────────────────────────────────────────────────────────

exports.getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, coupons });
  } catch (err) {
    next(err);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
};
