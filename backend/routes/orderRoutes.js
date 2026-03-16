const express = require('express');
const router = express.Router();
const {
  placeOrder,
  getFarmerOrders,
  getBuyerOrders,
  updateOrderStatus,
  getOrderById,
} = require('../controllers/orderController');

router.post('/', placeOrder);
router.get('/farmer/:farmerId', getFarmerOrders);
router.get('/buyer/:buyerId', getBuyerOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', updateOrderStatus);

module.exports = router;