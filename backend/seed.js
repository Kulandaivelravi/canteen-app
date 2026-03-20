const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');

const menuItems = [
  { name: 'Masala Dosa', description: 'Crispy rice crepe with spiced potato filling', price: 45, category: 'breakfast', preparationTime: 8, isAvailable: true },
  { name: 'Idli Sambar', description: '3 soft idlis with fresh sambar and chutneys', price: 30, category: 'breakfast', preparationTime: 5, isAvailable: true },
  { name: 'Poha', description: 'Flattened rice with onions, peas and spices', price: 25, category: 'breakfast', preparationTime: 5, isAvailable: true },
  { name: 'Upma', description: 'Semolina porridge with vegetables', price: 25, category: 'breakfast', preparationTime: 6, isAvailable: true },
  { name: 'Veg Fried Rice', description: 'Fragrant rice with fresh vegetables', price: 60, category: 'lunch', preparationTime: 12, isAvailable: true },
  { name: 'Chicken Biryani', description: 'Aromatic basmati with spiced chicken', price: 90, category: 'lunch', preparationTime: 15, isAvailable: true },
  { name: 'Paneer Butter Masala + Roti', description: 'Creamy paneer curry with 2 rotis', price: 75, category: 'lunch', preparationTime: 10, isAvailable: true },
  { name: 'Dal Rice', description: 'Comfort dal with steamed rice and papad', price: 50, category: 'lunch', preparationTime: 8, isAvailable: true },
  { name: 'Egg Curry + Rice', description: 'Spiced egg curry with steamed rice', price: 65, category: 'lunch', preparationTime: 10, isAvailable: true },
  { name: 'Samosa (2 pcs)', description: 'Crispy fried pastry with spiced filling', price: 20, category: 'snacks', preparationTime: 3, isAvailable: true },
  { name: 'Vada Pav', description: 'Mumbai street classic — spiced potato fritter in a bun', price: 25, category: 'snacks', preparationTime: 5, isAvailable: true },
  { name: 'Bread Omelette', description: 'Fluffy omelette with toasted bread', price: 35, category: 'snacks', preparationTime: 7, isAvailable: true },
  { name: 'Maggi Noodles', description: 'Classic masala noodles', price: 30, category: 'snacks', preparationTime: 8, isAvailable: true },
  { name: 'Masala Chai', description: 'Spiced milk tea', price: 12, category: 'beverages', preparationTime: 3, isAvailable: true },
  { name: 'Cold Coffee', description: 'Blended iced coffee with milk', price: 35, category: 'beverages', preparationTime: 4, isAvailable: true },
  { name: 'Fresh Lime Soda', description: 'Sweet or salted lime soda', price: 25, category: 'beverages', preparationTime: 2, isAvailable: true },
  { name: 'Mango Lassi', description: 'Thick mango yogurt drink', price: 40, category: 'beverages', preparationTime: 3, isAvailable: true },
  { name: 'Gulab Jamun (2 pcs)', description: 'Soft milk dumplings in rose syrup', price: 20, category: 'desserts', preparationTime: 2, isAvailable: true },
  { name: 'Ice Cream Cup', description: 'Vanilla / Chocolate / Strawberry', price: 30, category: 'desserts', preparationTime: 1, isAvailable: true },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/canteen_db');
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await MenuItem.deleteMany({});
    await Order.deleteMany({});
    console.log('Cleared existing data');

    await User.create({
      name: 'Canteen Admin',
      email: 'admin@canteen.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('✅ Admin created: admin@canteen.com / admin123');

    const students = await User.create([
      { name: 'Arjun Kumar', email: 'arjun@student.com', password: 'student123', role: 'student', studentId: 'CS2021001' },
      { name: 'Priya Sharma', email: 'priya@student.com', password: 'student123', role: 'student', studentId: 'CS2021002' },
      { name: 'Rohan Patel', email: 'rohan@student.com', password: 'student123', role: 'student', studentId: 'EE2021003' },
    ]);
    console.log('✅ Sample students created');

    const createdItems = await MenuItem.insertMany(menuItems);
    console.log(`✅ ${createdItems.length} menu items created`);

    await Order.insertMany([
      {
        student: students[0]._id,
        items: [
          { menuItem: createdItems[0]._id, name: createdItems[0].name, price: createdItems[0].price, quantity: 2, subtotal: createdItems[0].price * 2 },
          { menuItem: createdItems[13]._id, name: createdItems[13].name, price: createdItems[13].price, quantity: 1, subtotal: createdItems[13].price },
        ],
        totalAmount: createdItems[0].price * 2 + createdItems[13].price,
        status: 'Completed', paymentStatus: 'Paid', paymentMethod: 'UPI',
      },
      {
        student: students[1]._id,
        items: [{ menuItem: createdItems[5]._id, name: createdItems[5].name, price: createdItems[5].price, quantity: 1, subtotal: createdItems[5].price }],
        totalAmount: createdItems[5].price,
        status: 'Ready', paymentStatus: 'Paid', paymentMethod: 'Card',
      },
      {
        student: students[2]._id,
        items: [
          { menuItem: createdItems[9]._id, name: createdItems[9].name, price: createdItems[9].price, quantity: 2, subtotal: createdItems[9].price * 2 },
          { menuItem: createdItems[14]._id, name: createdItems[14].name, price: createdItems[14].price, quantity: 1, subtotal: createdItems[14].price },
        ],
        totalAmount: createdItems[9].price * 2 + createdItems[14].price,
        status: 'Preparing', paymentStatus: 'Paid', paymentMethod: 'Wallet',
      },
    ]);

    await MenuItem.findByIdAndUpdate(createdItems[0]._id, { $inc: { totalSold: 2 } });
    await MenuItem.findByIdAndUpdate(createdItems[5]._id, { $inc: { totalSold: 1 } });
    await MenuItem.findByIdAndUpdate(createdItems[9]._id, { $inc: { totalSold: 2 } });
    await MenuItem.findByIdAndUpdate(createdItems[13]._id, { $inc: { totalSold: 1 } });
    await MenuItem.findByIdAndUpdate(createdItems[14]._id, { $inc: { totalSold: 1 } });

    console.log('✅ Sample orders created');
    console.log('\n🎉 Seed complete!');
    console.log('Admin:   admin@canteen.com / admin123');
    console.log('Student: arjun@student.com / student123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
