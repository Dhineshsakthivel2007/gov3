/**
 * Customer Controller (CRM Module)
 * 
 * CRUD operations for customers.
 * All operations are scoped to the logged-in user (req.user._id).
 */

const Customer = require('./model');

// Create a new customer
const createCustomer = async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        const customer = await Customer.create({
            name,
            phone,
            email,
            address,
            createdBy: req.user._id,
        });
        res.status(201).json(customer);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create customer', error: error.message });
    }
};

// Get all customers for this user
const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch customers', error: error.message });
    }
};

// Get a single customer by ID
const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findOne({ _id: req.params.id, createdBy: req.user._id });
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json(customer);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch customer', error: error.message });
    }
};

// Update a customer
const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json(customer);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update customer', error: error.message });
    }
};

// Delete a customer
const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete customer', error: error.message });
    }
};

module.exports = { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer };
