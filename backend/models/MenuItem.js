const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  category: {
    type: String,
    enum: ['breakfast', 'lunch', 'snacks', 'beverages', 'desserts', 'other'],
    default: 'other',
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  image: {
    type: String,
    default: '',
  },
  preparationTime: {
    type: Number,
    default: 10,
  },
  totalSold: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
