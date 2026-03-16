const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    variety: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    quantityKg: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerKg: {
      type: Number,
      required: true,
      min: 1,
    },
    harvestDate: {
      type: Date,
      required: true,
    },
    availableFrom: {
      type: Date,
      required: true,
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    images: [String],
    status: {
      type: String,
      enum: ['available', 'sold', 'expired', 'hidden'],
      default: 'available',
      index: true,
    },
  },
  {
    timestamps: true, // ← handles createdAt & updatedAt automatically
  }
);

module.exports = mongoose.model('Crop', cropSchema);