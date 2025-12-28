const express = require('express');
const cors = require('cors');
const connectDb = require('./utils/db');
const inventoryRoutes = require('./route/inventoryroute');
const inventoryModel = require('./models/inventoryModel');

require('dotenv').config();


// Connect to Database
connectDb();

// Initialize Express App
const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api', inventoryRoutes);
app.get('/api/last-updated', async (req, res) => {
    try {
      const lastUpdated = await inventoryModel.findOne().sort({ updatedAt: -1 }).select('updatedAt');
      res.json({ lastUpdated: lastUpdated.updatedAt });
    } catch (error) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

// Start Server
const PORT = process.env.PORT || 5561;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
