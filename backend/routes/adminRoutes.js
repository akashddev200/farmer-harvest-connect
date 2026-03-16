const express = require('express');
const router = express.Router();

// Import both controllers correctly
const {
  getAllFarmers,
  getAllBuyers,
  getAllCrops,
  getReports,
  getAllOrders,
} = require('../controllers/adminController');

const { adminLogin } = require('../controllers/authController');

// ────────────────────────────────────────────────
// Public admin login (no auth middleware needed here)
// ────────────────────────────────────────────────
router.post('/login', adminLogin);

// ────────────────────────────────────────────────
// Protected admin data routes
// In production: add admin auth middleware here
// For now: frontend checks login first
// ────────────────────────────────────────────────
router.get('/reports', getReports);
router.get('/farmers', getAllFarmers);
router.get('/buyers', getAllBuyers);
router.get('/crops', getAllCrops);
// Add this line
router.get('/orders', getAllOrders);
// Optional future routes (uncomment when needed)
// router.get('/orders', getAllOrders);
// router.delete('/farmers/:id', deleteFarmer);
// router.delete('/crops/:id', deleteCrop);

module.exports = router;