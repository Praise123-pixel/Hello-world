const express = require("express");
const router = express.Router();
const multer = require("multer");
const { ensureaunthenticated, ensureAgent, ensureManager } = require("../middleware/auth");
const StockModel = require("../models/stockModel");
const salesModel = require("../models/salesModel");
const mongoose = require("mongoose");

// =================== MULTER CONFIG ===================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/uploads"); // Save in public/uploads
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); // Unique filename
  }
});
const upload = multer({ storage });

// =================== ROUTES ===================

// Show stock form
router.get("/stock", (req, res) => {
  res.render("stock");
});

// Post new stock
router.post("/stock", upload.single("image"), async (req, res) => {
  try {
    const { productName, productType, price, quantity, category, datebought } = req.body;
    const file = req.file;

    const stock = new StockModel({
      productName,
      productType,
      price,
      quantity,
      category,
      datebought,
      image: file ? `/uploads/${file.filename}` : null // public path for browser
    });

    await stock.save();
    console.log("✅ Stock saved:", stock);
    res.redirect("/stocklist");
  } catch (error) {
    console.error("❌ Error saving stock:", error.message);
    res.redirect("/stock");
  }
});

// Dashboard
router.get("/dashboard", async (req, res) => {
  try {
    // Aggregate expenses and revenue
    const totalExpensePoles = await StockModel.aggregate([
      { $match: { productName: "Poles" } },
      {
        $group: {
          _id: "$productType",
          totalQuantity: { $sum: "$quantity" },
          totalCost: { $sum: { $multiply: ["$quantity", "$price"] } }
        }
      }
    ]);

    const totalExpenseTimber = await StockModel.aggregate([
      { $match: { productName: "Timber" } },
      {
        $group: {
          _id: "$productType",
          totalQuantity: { $sum: "$quantity" },
          totalCost: { $sum: { $multiply: ["$quantity", "$price"] } }
        }
      }
    ]);

    const totalRevenue = await salesModel.aggregate([
      {
        $group: {
          _id: "$producttype",
          totalQuantity: { $sum: "$quantity" },
          totalRevenue: { $sum: "$totalPrice" }
        }
      }
    ]);

    res.render("dashboard", {
      totalExpensePoles: totalExpensePoles[0] || { totalQuantity: 0, totalCost: 0 },
      totalExpenseTimber: totalExpenseTimber[0] || { totalQuantity: 0, totalCost: 0 },
      totalRevenue: totalRevenue[0] || { totalQuantity: 0, totalRevenue: 0 }
    });
  } catch (error) {
    console.error("Aggregation Error:", error.message);
    res.status(400).send("Unable to fetch data for dashboard.");
  }
});

// Get stock list
router.get("/stocklist", async (req, res) => {
  try {
    const items = await StockModel.find().sort({ $natural: -1 });
    res.render("stocktable", { items });
  } catch (error) {
    console.error("Error fetching items:", error.message);
    res.status(400).send("Unable to get data from the database.");
  }
});

// Edit stock (GET form)
router.get("/editstock/:id", async (req, res) => {
  try {
    const item = await StockModel.findById(req.params.id);
    if (!item) return res.status(404).send("Product not found");

    res.render("editstock", { item });
  } catch (error) {
    console.error("Error loading edit form:", error.message);
    res.status(500).send("Error loading edit form");
  }
});

// Edit stock (PUT request)
router.put("/editstock/:id", async (req, res) => {
  try {
    const updatedProduct = await StockModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!updatedProduct) return res.status(404).send("Product not found");

    res.redirect("/stocklist");
  } catch (error) {
    console.error("Error updating product:", error.message);
    res.status(500).send("Error updating product");
  }
});

// Delete stock
router.post("/deletestock", async (req, res) => {
  try {
    await StockModel.deleteOne({ _id: req.body.id });
    res.redirect("/stocklist");
  } catch (error) {
    console.error("Error deleting stock:", error.message);
    res.status(400).send("Unable to delete item from the database.");
  }
});

module.exports = router;
