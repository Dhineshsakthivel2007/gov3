/**
 * SmartMod — Main Server Entry Point
 * 
 * This file:
 * 1. Loads environment variables
 * 2. Connects to MongoDB (uses in-memory MongoDB if no external MongoDB is available)
 * 3. Sets up Express middleware (CORS, JSON parsing)
 * 4. Mounts all module routes
 * 5. Auto-seeds demo data if the database is empty
 * 6. Starts the server
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();

// ---------------------
// Middleware
// ---------------------
app.use(cors());
app.use(express.json());

// ---------------------
// Mount Module Routes
// ---------------------
app.use('/api/auth', require('./modules/auth/routes'));
app.use('/api/customers', require('./modules/crm/routes'));
app.use('/api/items', require('./modules/inventory/routes'));
app.use('/api/invoices', require('./modules/billing/routes'));
app.use('/api/dashboard', require('./modules/dashboard/routes'));
app.use('/api/export', require('./modules/export/routes'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SmartMod API is running' });
});

// ---------------------
// Auto-Seed if DB is empty
// ---------------------
async function autoSeed() {
  const User = require('./modules/auth/model');
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log('📦 Database is empty — seeding demo data...');
    const Customer = require('./modules/crm/model');
    const Item = require('./modules/inventory/model');
    const Invoice = require('./modules/billing/model');

    // Create demo user
    const user = await User.create({
      name: 'Demo Owner',
      email: 'demo@smartmod.com',
      password: 'demo123',
      role: 'owner',
    });

    // Sample customers
    const customers = await Customer.insertMany([
      { name: 'Ravi Kumar', phone: '9876543210', email: 'ravi@example.com', address: '123 Gandhi Street, Chennai', createdBy: user._id },
      { name: 'Priya Sharma', phone: '9876543211', email: 'priya@example.com', address: '45 Nehru Road, Coimbatore', createdBy: user._id },
      { name: 'Arjun Patel', phone: '9876543212', email: 'arjun@example.com', address: '78 MG Road, Madurai', createdBy: user._id },
      { name: 'Lakshmi Devi', phone: '9876543213', email: 'lakshmi@example.com', address: '12 Temple Street, Trichy', createdBy: user._id },
      { name: 'Mohammed Ali', phone: '9876543214', email: 'ali@example.com', address: '56 Park Avenue, Salem', createdBy: user._id },
    ]);

    // Sample items
    const items = await Item.insertMany([
      { name: 'Basmati Rice (1kg)', price: 85, quantity: 50, unit: 'kg', lowStockThreshold: 10, createdBy: user._id },
      { name: 'Toor Dal (1kg)', price: 120, quantity: 30, unit: 'kg', lowStockThreshold: 5, createdBy: user._id },
      { name: 'Coconut Oil (500ml)', price: 95, quantity: 40, unit: 'bottle', lowStockThreshold: 8, createdBy: user._id },
      { name: 'Sugar (1kg)', price: 45, quantity: 60, unit: 'kg', lowStockThreshold: 10, createdBy: user._id },
      { name: 'Tea Powder (250g)', price: 75, quantity: 3, unit: 'pack', lowStockThreshold: 5, createdBy: user._id },
      { name: 'Wheat Flour (1kg)', price: 40, quantity: 45, unit: 'kg', lowStockThreshold: 10, createdBy: user._id },
      { name: 'Milk (1L)', price: 55, quantity: 2, unit: 'litre', lowStockThreshold: 5, createdBy: user._id },
      { name: 'Salt (1kg)', price: 20, quantity: 80, unit: 'kg', lowStockThreshold: 15, createdBy: user._id },
    ]);

    // Sample invoices
    await Invoice.create({
      invoiceNumber: 'INV-20240301-001',
      customer: customers[0]._id,
      items: [
        { item: items[0]._id, itemName: items[0].name, quantity: 5, price: items[0].price, total: items[0].price * 5 },
        { item: items[1]._id, itemName: items[1].name, quantity: 2, price: items[1].price, total: items[1].price * 2 },
      ],
      subtotal: 665, total: 665, status: 'paid', createdBy: user._id,
    });

    await Invoice.create({
      invoiceNumber: 'INV-20240301-002',
      customer: customers[1]._id,
      items: [
        { item: items[2]._id, itemName: items[2].name, quantity: 3, price: items[2].price, total: items[2].price * 3 },
        { item: items[3]._id, itemName: items[3].name, quantity: 10, price: items[3].price, total: items[3].price * 10 },
      ],
      subtotal: 735, total: 735, status: 'unpaid', createdBy: user._id,
    });

    await Invoice.create({
      invoiceNumber: 'INV-20240301-003',
      customer: customers[2]._id,
      items: [
        { item: items[4]._id, itemName: items[4].name, quantity: 2, price: items[4].price, total: items[4].price * 2 },
        { item: items[5]._id, itemName: items[5].name, quantity: 5, price: items[5].price, total: items[5].price * 5 },
        { item: items[6]._id, itemName: items[6].name, quantity: 4, price: items[6].price, total: items[6].price * 4 },
      ],
      subtotal: 570, total: 570, status: 'paid', createdBy: user._id,
    });

    console.log('✅ Demo data seeded! Login: demo@smartmod.com / demo123');
  }
}

// ---------------------
// Connect to MongoDB
// ---------------------
let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  let mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/smartmod';

  try {
    // Try connecting to external MongoDB first
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    // If external MongoDB is not available, use in-memory MongoDB
    console.log('⚠️  External MongoDB not available. Starting in-memory MongoDB...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    mongoUri = mongod.getUri();
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to in-memory MongoDB');
  }

  // Auto-seed if database is empty
  await autoSeed();
  isConnected = true;
}

// Export for Vercel serverless
module.exports = { app, connectDB };

// ---------------------
// Standalone Server Start (only when run directly)
// ---------------------
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 SmartMod server running on http://localhost:${PORT}`);
    });
  }).catch((err) => {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  });
}
