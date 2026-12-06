const Coupon = require('../models/Coupon');

// POST /api/coupons/validate
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });

    const { valid, message } = coupon.isValid(req.user._id, parseFloat(cartTotal) || 0);
    if (!valid) return res.status(400).json({ success: false, message });

    const discount = coupon.calculateDiscount(parseFloat(cartTotal) || 0);
    res.json({ success: true, coupon: { _id: coupon._id, code: coupon.code, discount } });
  } catch (err) {
    next(err);
  }
};
