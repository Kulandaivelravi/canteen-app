const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, studentOnly } = require('../middleware/auth');

// @POST /api/orders
router.post('/', protect, studentOnly, async (req, res) => {
  try {
    const { items, paymentMethod, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must have at least one item' });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem) return res.status(404).json({ message: `Menu item not found` });
      if (!menuItem.isAvailable) return res.status(400).json({ message: `${menuItem.name} is currently unavailable` });

      const subtotal = menuItem.price * item.quantity;
      totalAmount += subtotal;
      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        subtotal,
      });
    }

    const paymentStatus = 'Paid';
    const estimatedReadyTime = new Date(Date.now() + 20 * 60 * 1000);

    const order = await Order.create({
      student: req.user._id,
      items: orderItems,
      totalAmount,
      paymentStatus,
      paymentMethod: paymentMethod || 'UPI',
      notes: notes || '',
      estimatedReadyTime,
    });

    for (const item of orderItems) {
      await MenuItem.findByIdAndUpdate(item.menuItem, { $inc: { totalSold: item.quantity } });
    }

    const populatedOrder = await Order.findById(order._id).populate('student', 'name email studentId');
    res.status(201).json(populatedOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/orders/my
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const orders = await Order.find({ student: req.user._id })
      .sort({ createdAt: -1 })
      .populate('student', 'name email studentId');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id })
      .populate('student', 'name email studentId');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (req.user.role === 'student' && order.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
