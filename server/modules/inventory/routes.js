/**
 * Item Routes (Inventory Module)
 * 
 * GET    /api/items           - List all items
 * POST   /api/items           - Create an item
 * GET    /api/items/low-stock - Get low stock items
 * GET    /api/items/:id       - Get one item
 * PUT    /api/items/:id       - Update an item
 * DELETE /api/items/:id       - Delete an item
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../auth/controller');
const {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    getLowStockItems,
} = require('./controller');

router.use(protect);

// Important: /low-stock must come BEFORE /:id, otherwise Express will treat "low-stock" as an id
router.get('/low-stock', getLowStockItems);
router.route('/').get(getItems).post(createItem);
router.route('/:id').get(getItemById).put(updateItem).delete(deleteItem);

module.exports = router;
