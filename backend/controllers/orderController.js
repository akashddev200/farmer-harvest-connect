const Order = require('../models/Order');
const Crop = require('../models/Crop');
const Buyer = require('../models/Buyer');
const Farmer = require('../models/Farmer');

// 1. Place new order (Buyer)
exports.placeOrder = async (req, res) => {
  try {
    const { cropId, buyerId, quantityKg, deliveryLocation, notes } = req.body;

    if (!cropId || !buyerId || !quantityKg) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const crop = await Crop.findById(cropId).populate('farmer');
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    if (crop.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Crop no longer available' });
    }
    if (crop.quantityKg < quantityKg) {
      return res.status(400).json({ success: false, message: 'Requested quantity exceeds available stock' });
    }

    const totalPrice = quantityKg * crop.pricePerKg;

    const order = new Order({
      crop: cropId,
      farmer: crop.farmer._id,
      buyer: buyerId,
      quantityKg,
      totalPrice,
      deliveryLocation: deliveryLocation || '',
      notes: notes || '',
      status: 'pending',
    });

    await order.save();

    // Optional: reduce crop quantity (you can decide if partial orders allowed)
    // crop.quantityKg -= quantityKg;
    // if (crop.quantityKg <= 0) crop.status = 'sold';
    // await crop.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// 2. Get orders for a farmer (Farmer dashboard)
exports.getFarmerOrders = async (req, res) => {
  try {
    const { farmerId } = req.params;

    const orders = await Order.find({ farmer: farmerId })
      .populate('crop', 'name variety pricePerKg')
      .populate('buyer', 'name phone city state')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 3. Get orders for a buyer (Buyer dashboard)
exports.getBuyerOrders = async (req, res) => {
  try {
    const { buyerId } = req.params;

    const orders = await Order.find({ buyer: buyerId })
      .populate('crop', 'name variety pricePerKg')
      .populate('farmer', 'name phone village district state')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 4. Update order status (Farmer or Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, userId, role } = req.body; // role = 'farmer' or 'admin'

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const validStatuses = ['pending', 'accepted', 'rejected', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // Simple authorization
    if (role === 'farmer' && order.farmer.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    // Admin can update anything (no check)

    order.status = status;

    if (status === 'accepted') order.acceptedAt = new Date();
    if (status === 'delivered') order.deliveredAt = new Date();

    await order.save();

    res.json({ success: true, message: `Order updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 5. Get single order detail
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('crop')
      .populate('farmer', 'name phone')
      .populate('buyer', 'name phone');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};