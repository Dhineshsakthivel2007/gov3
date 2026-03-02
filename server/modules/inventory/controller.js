/**
 * Item Controller (Inventory Module)
 * 
 * CRUD + low-stock query for inventory items.
 */

const Item = require('./model');

// Create a new item
const createItem = async (req, res) => {
    try {
        const { name, price, quantity, unit, lowStockThreshold } = req.body;
        const item = await Item.create({
            name,
            price,
            quantity,
            unit,
            lowStockThreshold,
            createdBy: req.user._id,
        });
        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: 'Failed to create item', error: error.message });
    }
};

// Get all items for this user
const getItems = async (req, res) => {
    try {
        const items = await Item.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch items', error: error.message });
    }
};

// Get a single item by ID
const getItemById = async (req, res) => {
    try {
        const item = await Item.findOne({ _id: req.params.id, createdBy: req.user._id });
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch item', error: error.message });
    }
};

// Update an item
const updateItem = async (req, res) => {
    try {
        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json(item);
    } catch (error) {
        res.status(500).json({ message: 'Failed to update item', error: error.message });
    }
};

// Delete an item
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete item', error: error.message });
    }
};

// Get items that are below the low stock threshold
const getLowStockItems = async (req, res) => {
    try {
        const items = await Item.find({
            createdBy: req.user._id,
            $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch low stock items', error: error.message });
    }
};

module.exports = { createItem, getItems, getItemById, updateItem, deleteItem, getLowStockItems };
