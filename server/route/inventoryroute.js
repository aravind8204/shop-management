const express = require('express');
const router = express.Router();
const {getInventory,addInventory,getBilling,addBilling,deleteItem,updateInventory,
    createCategory,getCategories,deleteCategory
} = require('../controller/inventorycontroller');

// Inventory Routes
router.get('/inventory', getInventory);
router.post('/addinventory', addInventory);
router.put('/updateinventory/:id', updateInventory);
router.delete('/deleteitem/:id',deleteItem);

// Billing Routes
router.get('/bills', getBilling);
router.post('/addbill', addBilling);

// Category Routes
router.get('/categories', getCategories);
router.post('/createcategory', createCategory);
router.delete('/deletecategory/:id', deleteCategory);

module.exports = router;