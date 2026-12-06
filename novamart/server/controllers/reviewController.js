const Review = require('../models/Review');
const Order = require('../models/Order');

// POST /api/reviews/:productId
exports.createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    // Check if user has purchased the product
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'items.product': productId,
      status: 'delivered',
    });
    // Allow reviews without purchase requirement (comment out the below check to enforce purchase)
    // if (!hasPurchased) {
    //   return res.status(403).json({ success: false, message: 'You can only review products you have purchased' });
    // }

    // Upsert review (one per user per product)
    const review = await Review.findOneAndUpdate(
      { user: req.user._id, product: productId },
      { rating: parseInt(rating), comment },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Trigger rating recalculation via post-save hook
    if (review.isNew) {
      await review.save();
    }

    await review.populate('user', 'name');
    res.status(201).json({ success: true, review });
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/:productId
exports.getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};
