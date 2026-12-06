const Wishlist = require('../models/Wishlist');

// GET /api/wishlist
exports.getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate({ path: 'items.product', select: 'name price discount images stock category', populate: { path: 'category', select: 'name' } });

    if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, items: [] });

    res.json({ success: true, items: wishlist.items.filter((i) => i.product) });
  } catch (err) {
    next(err);
  }
};

// POST /api/wishlist
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, items: [] });

    const exists = wishlist.items.some((i) => i.product.toString() === productId);
    if (!exists) wishlist.items.push({ product: productId });
    await wishlist.save();

    await wishlist.populate({ path: 'items.product', select: 'name price discount images stock category', populate: { path: 'category', select: 'name' } });

    res.json({ success: true, items: wishlist.items.filter((i) => i.product) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/wishlist/:productId
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.items = wishlist.items.filter((i) => i.product.toString() !== req.params.productId);
      await wishlist.save();
    }
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};
