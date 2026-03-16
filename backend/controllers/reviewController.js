const Review = require('../models/Review');
const Order = require('../models/Order');

// 1. Add review (Buyer — after delivery)
exports.addReview = async (req, res) => {
  try {
    const { orderId, buyerId, rating, comment } = req.body;

    if (!orderId || !buyerId || !rating) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be 1–5' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (order.buyer.toString() !== buyerId) {
      return res.status(403).json({ success: false, message: 'Not your order' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Can only review delivered orders' });
    }

    // Check if already reviewed
    const existing = await Review.findOne({ order: orderId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Already reviewed this order' });
    }

    const review = new Review({
      order: orderId,
      farmer: order.farmer,
      buyer: buyerId,
      rating,
      comment: comment || '',
    });

    await review.save();

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      review,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 2. Get all reviews for a farmer (public / farmer profile)
exports.getFarmerReviews = async (req, res) => {
  try {
    const { farmerId } = req.params;

    const reviews = await Review.find({ farmer: farmerId })
      .populate('buyer', 'name')
      .populate('order', 'crop quantityKg totalPrice')
      .sort({ createdAt: -1 })
      .lean();

    // Simple average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    res.json({
      success: true,
      count: reviews.length,
      averageRating: avgRating.toFixed(1),
      reviews,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};