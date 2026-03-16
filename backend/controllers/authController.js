const Farmer = require('../models/Farmer');
const Buyer = require('../models/Buyer');

// ────────────────────────────────────────────────
// Farmer Auth
// ────────────────────────────────────────────────
exports.registerFarmer = async (req, res) => {
  try {
    const { username, password, name, phone, village, district, state } = req.body;

    if (!username || !password || !name || !phone) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const existing = await Farmer.findOne({ username });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    const farmer = new Farmer({
      username,
      password,           // plain text – as per your no-JWT / basic validation requirement
      name,
      phone,
      village: village || '',
      district: district || '',
      state: state || '',
    });

    await farmer.save();

    res.status(201).json({
      success: true,
      message: 'Farmer registered successfully',
      farmer: {
        id: farmer._id,
        username: farmer.username,
        name: farmer.name,
        phone: farmer.phone,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.loginFarmer = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    const farmer = await Farmer.findOne({ username });
    if (!farmer) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (farmer.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      farmer: {
        id: farmer._id,
        username: farmer.username,
        name: farmer.name,
        phone: farmer.phone,
        village: farmer.village,
        district: farmer.district,
        state: farmer.state,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ────────────────────────────────────────────────
// Buyer Auth
// ────────────────────────────────────────────────
exports.registerBuyer = async (req, res) => {
  try {
    const { username, password, name, phone, city, state } = req.body;

    if (!username || !password || !name || !phone) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const existing = await Buyer.findOne({ username });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    const buyer = new Buyer({
      username,
      password,
      name,
      phone,
      city: city || '',
      state: state || '',
    });

    await buyer.save();

    res.status(201).json({
      success: true,
      message: 'Buyer registered successfully',
      buyer: {
        id: buyer._id,
        username: buyer.username,
        name: buyer.name,
        phone: buyer.phone,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.loginBuyer = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    const buyer = await Buyer.findOne({ username });
    if (!buyer) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (buyer.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      buyer: {
        id: buyer._id,
        username: buyer.username,
        name: buyer.name,
        phone: buyer.phone,
        city: buyer.city,
        state: buyer.state,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ────────────────────────────────────────────────
// Admin Auth (simple hardcoded – no model)
// ────────────────────────────────────────────────
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

exports.adminLogin = (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Credentials required' });
    }

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      return res.json({
        success: true,
        message: 'Admin login successful',
        admin: { username: 'admin', role: 'admin' },
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};