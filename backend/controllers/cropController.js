const Crop = require('../models/Crop');
const Farmer = require('../models/Farmer');
const multer = require('multer');
const path = require('path');

// 1. Add new crop (Farmer only)
exports.addCrop = async (req, res) => {
  try {
    const { name, variety, quantityKg, pricePerKg, harvestDate, availableFrom, description } = req.body;
    const farmerId = req.body.farmerId; // sent from frontend after login
     const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    if (!farmerId) {
      return res.status(401).json({ success: false, message: 'Farmer ID required' });
    }

    // Optional: verify farmer exists
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }

    if (!name || !quantityKg || !pricePerKg || !harvestDate) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const crop = new Crop({
      farmer: farmerId,
      name,
      variety: variety || '',
      quantityKg,
      pricePerKg,
      harvestDate: new Date(harvestDate),
      availableFrom: availableFrom ? new Date(availableFrom) : new Date(),
      description: description || '',
      status: 'available',
      images
    });

    await crop.save();

    res.status(201).json({
      success: true,
      message: 'Crop added successfully',
      crop,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// 2. Get all crops of a specific farmer
exports.getFarmerCrops = async (req, res) => {
  try {
    const { farmerId } = req.params;

    const crops = await Crop.find({ farmer: farmerId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: crops.length,
      crops,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 3. Get single crop (public or farmer)
exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id)
      .populate('farmer', 'name phone village district state');

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    res.json({ success: true, crop });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 4. Update crop (Farmer only)
exports.updateCrop = async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.body.farmerId;

    const crop = await Crop.findById(id);
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (crop.farmer.toString() !== farmerId) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this crop' });
    }

    // Allow updating only these fields (or more if needed)
    const allowedUpdates = ['name', 'variety', 'quantityKg', 'pricePerKg', 'harvestDate', 'availableFrom', 'description', 'status'];
    const updates = {};

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.harvestDate) updates.harvestDate = new Date(updates.harvestDate);
    if (updates.availableFrom) updates.availableFrom = new Date(updates.availableFrom);

    Object.assign(crop, updates);
    await crop.save();

    res.json({
      success: true,
      message: 'Crop updated',
      crop,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 5. Delete / mark unavailable
exports.deleteCrop = async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.body.farmerId;

    const crop = await Crop.findById(id);
    if (!crop) {
      return res.status(404).json({ success: false, message: 'Crop not found' });
    }

    if (crop.farmer.toString() !== farmerId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Soft delete (change status) — better for orders history
    crop.status = 'hidden';
    await crop.save();

    // Or hard delete: await Crop.findByIdAndDelete(id);

    res.json({ success: true, message: 'Crop removed / hidden' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// 6. Get all available crops (for buyers to browse)
exports.getAvailableCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ status: 'available' })
      .populate('farmer', 'name phone village district state -_id')
      .sort({ createdAt: -1 })
      .limit(50) // prevent overload in early version
      .lean();

    res.json({
      success: true,
      count: crops.length,
      crops,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// Setup multer for file uploads (example: save to disk)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });