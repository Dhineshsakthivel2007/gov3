/**
 * Customer Routes (CRM Module)
 * 
 * All routes are protected — user must be logged in.
 * 
 * GET    /api/customers      - List all customers
 * POST   /api/customers      - Create a customer
 * GET    /api/customers/:id  - Get one customer
 * PUT    /api/customers/:id  - Update a customer
 * DELETE /api/customers/:id  - Delete a customer
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../auth/controller');
const {
    createCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
} = require('./controller');

// All customer routes require authentication
router.use(protect);

router.route('/').get(getCustomers).post(createCustomer);
router.route('/:id').get(getCustomerById).put(updateCustomer).delete(deleteCustomer);

module.exports = router;
