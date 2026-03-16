const Farmer = require('../models/Farmer');
const Buyer = require('../models/Buyer');
const Crop = require('../models/Crop');
const Order = require('../models/Order');
const Review = require('../models/Review');

// ────────────────────────────────────────────────
// Get basic platform statistics (for dashboard cards)
// ────────────────────────────────────────────────
exports.getReports = async (req, res) => {
  try {
    const stats = {
      totalFarmers: await Farmer.countDocuments(),
      totalBuyers: await Buyer.countDocuments(),
      totalCrops: await Crop.countDocuments(),
      availableCrops: await Crop.countDocuments({ status: 'available' }),
      totalOrders: await Order.countDocuments(),
      pendingOrders: await Order.countDocuments({ status: 'pending' }),
      deliveredOrders: await Order.countDocuments({ status: 'delivered' }),
      totalReviews: await Review.countDocuments(),
    };

    res.status(200).json({ success: true, stats });
  } catch (err) {
    console.error('[getReports] Error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate reports',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
};

// ────────────────────────────────────────────────
// Get all farmers (without password)
// ────────────────────────────────────────────────
exports.getAllFarmers = async (req, res) => {
  try {
    const farmers = await Farmer.find()
      .select('-password -__v') // exclude password & mongoose version key
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: farmers.length,
      farmers,
    });
  } catch (err) {
    console.error('[getAllFarmers] Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch farmers' });
  }
};

// ────────────────────────────────────────────────
// Get all buyers
// ────────────────────────────────────────────────
exports.getAllBuyers = async (req, res) => {
  try {
    const buyers = await Buyer.find()
      .select('-password -__v')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: buyers.length,
      buyers,
    });
  } catch (err) {
    console.error('[getAllBuyers] Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch buyers' });
  }
};

// ────────────────────────────────────────────────
// Get all crops (with optional ?status= filter)
// ────────────────────────────────────────────────
exports.getAllCrops = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const crops = await Crop.find(filter)
      .populate('farmer', 'name phone village district state')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: crops.length,
      crops,
    });
  } catch (err) {
    console.error('[getAllCrops] Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch crops' });
  }
};

// Add this function
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('crop', 'name variety')
      .populate('farmer', 'name phone')
      .populate('buyer', 'name phone')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (err) {
    console.error('[getAllOrders] Error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};