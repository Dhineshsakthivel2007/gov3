/**
 * Seed Script
 * 
 * Populates the database with sample data for demo/testing.
 * Run with: npm run seed (or: node seed.js)
 * 
 * Creates:
 * - 1 demo user (owner)
 * - 5 sample customers
 * - 8 sample inventory items
 * - 3 sample invoices
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./modules/auth/model');
const Customer = require('./modules/crm/model');
const Item = require('./modules/inventory/model');
const Invoice = require('./modules/billing/model');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smartmod';

const seedData = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB for seeding');

        // Clear existing data
        await User.deleteMany({});
        await Customer.deleteMany({});
        await Item.deleteMany({});
        await Invoice.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create demo user
        const user = await User.create({
            name: 'Demo Owner',
            email: 'demo@smartmod.com',
            password: 'demo123',
            role: 'owner',
        });
        console.log('👤 Created demo user: demo@smartmod.com / demo123');

        // Create sample customers
        const customers = await Customer.insertMany([
            { name: 'Ravi Kumar', phone: '9876543210', email: 'ravi@example.com', address: '123 Gandhi Street, Chennai', createdBy: user._id },
            { name: 'Priya Sharma', phone: '9876543211', email: 'priya@example.com', address: '45 Nehru Road, Coimbatore', createdBy: user._id },
            { name: 'Arjun Patel', phone: '9876543212', email: 'arjun@example.com', address: '78 MG Road, Madurai', createdBy: user._id },
            { name: 'Lakshmi Devi', phone: '9876543213', email: 'lakshmi@example.com', address: '12 Temple Street, Trichy', createdBy: user._id },
            { name: 'Mohammed Ali', phone: '9876543214', email: 'ali@example.com', address: '56 Park Avenue, Salem', createdBy: user._id },
        ]);
        console.log(`🧑‍🤝‍🧑 Created ${customers.length} sample customers`);

        // Create sample items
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
        console.log(`📦 Created ${items.length} sample items`);

        // Create sample invoices
        const invoice1 = await Invoice.create({
            invoiceNumber: 'INV-20240301-001',
            customer: customers[0]._id,
            items: [
                { item: items[0]._id, itemName: items[0].name, quantity: 5, price: items[0].price, total: items[0].price * 5 },
                { item: items[1]._id, itemName: items[1].name, quantity: 2, price: items[1].price, total: items[1].price * 2 },
            ],
            subtotal: 665,
            total: 665,
            status: 'paid',
            createdBy: user._id,
        });

        const invoice2 = await Invoice.create({
            invoiceNumber: 'INV-20240301-002',
            customer: customers[1]._id,
            items: [
                { item: items[2]._id, itemName: items[2].name, quantity: 3, price: items[2].price, total: items[2].price * 3 },
                { item: items[3]._id, itemName: items[3].name, quantity: 10, price: items[3].price, total: items[3].price * 10 },
            ],
            subtotal: 735,
            total: 735,
            status: 'unpaid',
            createdBy: user._id,
        });

        const invoice3 = await Invoice.create({
            invoiceNumber: 'INV-20240301-003',
            customer: customers[2]._id,
            items: [
                { item: items[4]._id, itemName: items[4].name, quantity: 2, price: items[4].price, total: items[4].price * 2 },
                { item: items[5]._id, itemName: items[5].name, quantity: 5, price: items[5].price, total: items[5].price * 5 },
                { item: items[6]._id, itemName: items[6].name, quantity: 4, price: items[6].price, total: items[6].price * 4 },
            ],
            subtotal: 570,
            total: 570,
            status: 'paid',
            createdBy: user._id,
        });

        console.log('🧾 Created 3 sample invoices');
        console.log('\n✅ Database seeded successfully!');
        console.log('\n📋 Login credentials:');
        console.log('   Email: demo@smartmod.com');
        console.log('   Password: demo123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error.message);
        process.exit(1);
    }
};

seedData();
