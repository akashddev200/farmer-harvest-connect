const express = require('express');
const router = express.Router();
const {
  registerFarmer,
  loginFarmer,
  registerBuyer,
  loginBuyer,
  adminLogin,
} = require('../controllers/authController');

// Farmer routes
router.post('/farmer/register', registerFarmer);
router.post('/farmer/login', loginFarmer);

// Buyer routes
router.post('/buyer/register', registerBuyer);
router.post('/buyer/login', loginBuyer);

// Admin route
router.post('/admin/login', adminLogin);

module.exports = router;