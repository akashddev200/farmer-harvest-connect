const express = require('express');
const router = express.Router();
const {
  addCrop,
  getFarmerCrops,
  getCropById,
  updateCrop,
  deleteCrop,
  getAvailableCrops,
} = require('../controllers/cropController');
const upload = require("../middleware/upload");

// Public routes
router.get('/available', getAvailableCrops);
router.get('/:id', getCropById);

// Farmer-specific routes (in real app you'd add auth middleware, but per spec we use farmerId in body)
router.post('/', addCrop);
router.get('/farmer/:farmerId', getFarmerCrops);
router.put('/:id', updateCrop);
router.delete('/:id', deleteCrop);
// In routes/cropRoutes.js
router.post('/', upload.array('images', 5), addCrop);
router.put('/:id', upload.array('images', 5), updateCrop);
module.exports = router;