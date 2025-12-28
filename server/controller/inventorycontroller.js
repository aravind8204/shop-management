const inventoryModel = require('../models/inventoryModel');
const billingModel = require('../models/billingModel');
const categoryModel = require('../models/Categorymodel');

const getInventory = async (req, res) => {
    try {
        const inventoryData = await inventoryModel.find();
        res.status(200).json(inventoryData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const addInventory = async (req, res) => {
    const { name, category, quantity, minstock, cost, price } = req.body;
    const sku = await generateSKU(category, name);
    try {
        const item = await inventoryModel.create({ name, sku, category, quantity, minstock, cost, price });

        return res.status(201).json({item, message: "Inventory item added successfully"});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const updateInventory = async (req, res) => {
    const { id } = req.params;
    const { name, category, quantity, minstock, cost, price } = req.body;
    const sku = await generateSKU(category, name);
    try {
        const item = await inventoryModel.findByIdAndUpdate(id, { name, sku, category, quantity, minstock, cost, price }, { new: true });

        return res.status(200).json({item, message: "Inventory item updated successfully"});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getBilling = async (req, res) => {
    try {
        const billingData = await billingModel.find().populate('items.item');
        res.status(200).json(billingData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const addBilling = async (req, res) => {
    try {

        const count = await billingModel.countDocuments() + 1;
        const d = new Date();
        const billno = `INV-${d.toLocaleString().split('/')[2].split(" ")[0].slice(0,4)}-${d.toLocaleString().split("/")[0]}-${count.toString().padStart(4, '0')}`;

        const { date,total,items,totalcost,totalprofit } = req.body;

        for (let p of items) {
            const item = await inventoryModel.findById(p.item);


            // reduce stock
            item.quantity -= p.quantity;
            await item.save();
        }


        const bill = await billingModel.create({billno,date,items,total,totalcost,profit:totalprofit});
        

        return res.status(201).json({bill,message: "Billing created successfully"});
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const deleteItem = async(req, res)=>{
    const {id} = req.params;
    try{
        const item = await inventoryModel.findByIdAndDelete(id);
        return res.status(200).json({message:"item deleted successfully"});
    } catch (err){
        res.status(500).json(err);
    }
}

const generateSKU = async (category, brand) => {
  const categoryCode = category.substring(0, 3).toUpperCase();
  const brandCode = brand.substring(0, 2).toUpperCase();

  const date = new Date();
  const dateCode = `${date.getFullYear().toString().slice(2)}${String(
    date.getMonth() + 1
  ).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;

  // Count products for today
  const count = await inventoryModel.countDocuments({
    createdAt: {
      $gte: new Date(date.setHours(0, 0, 0)),
      $lte: new Date(date.setHours(23, 59, 59)),
    },
  });

  const sequence = String(count + 1).padStart(4, "0");

  return `${categoryCode}-${brandCode}-${dateCode}-${sequence}`;
};

const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
const createCategory = async (req, res) => {
  try {
    const { category } = req.body;

    if (!category) {
      return res.status(400).json({ message: "Category name required" });
    }

    const exists = await categoryModel.findOne({ name:category });
    if (exists) {
      return res.status(409).json({ message: "Category already exists" });
    }

    const newCategory = await categoryModel.create({ name : category });
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

const deleteCategory = async (req, res) => {
  try {
    await categoryModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
module.exports = {
    getInventory,
    addInventory,
    getBilling,
    addBilling,
    deleteItem,
    updateInventory,
    createCategory,
    getCategories,
    deleteCategory
}