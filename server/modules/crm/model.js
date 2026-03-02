/**
 * Customer Model (CRM Module)
 * 
 * Stores customer information for billing and communication.
 * Each customer belongs to the user who created them (createdBy).
 */

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Customer name is required'],
        trim: true,
    },
    phone: {
        type: String,
        trim: true,
        default: '',
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        default: '',
    },
    address: {
        type: String,
        trim: true,
        default: '',
    },
    // Links this customer to the user who created them
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Customer', customerSchema);
