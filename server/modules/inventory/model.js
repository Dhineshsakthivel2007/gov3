/**
 * Item Model (Inventory Module)
 * 
 * Stores product/item information including price, quantity, and low stock threshold.
 * Items belong to the user who created them.
 */

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Item name is required'],
        trim: true,
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: 0,
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: 0,
        default: 0,
    },
    unit: {
        type: String,
        trim: true,
        default: 'pcs', // e.g. pcs, kg, litre, box
    },
    lowStockThreshold: {
        type: Number,
        default: 5, // Alert when quantity drops below this number
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Item', itemSchema);
