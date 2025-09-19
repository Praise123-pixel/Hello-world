const express = require("express");
const router = express.Router();
const { ensureaunthenticated, ensureAgent } = require("../middleware/auth");
const salesModel = require("../models/salesModel");
const stockModel = require("../models/stockModel");

// ================= Show Add Sales Page =================
router.get("/addsales", ensureaunthenticated, ensureAgent, async (req, res) => {
  try {
    const stocks = await stockModel.find();
    res.render("sales", { stocks });
  } catch (error) {
    console.error("Error loading add sales page:", error.message);
    res.redirect("/");
  }
});

// ================= Handle Sales Submission =================
router.post("/addsales", ensureaunthenticated, ensureAgent, async (req, res) => {
  try {
    const { stockId, customername, quantity, unitPrice, transportCheck, paymenttype } = req.body;

    if (!stockId) {
      return res.status(400).send("No stock selected.");
    }

    const qty = Number(quantity);
    const price = Number(unitPrice);

    // Find stock by ID
    const stock = await stockModel.findById(stockId);
    if (!stock) {
      return res.status(400).send(`No stock found for ID: ${stockId}`);
    }

    if (stock.quantity < qty) {
      return res.status(400).send(`Insufficient stock. Only ${stock.quantity} available.`);
    }

    // Calculate total
    let total = price * qty;
    if (transportCheck) total *= 1.05;

    // Create sale using stock info
    const sale = new salesModel({
      producttype: stock.productType, // ✅ get type from stock
      productname: stock.productName, // ✅ get name from stock
      customername,
      salesAgent: req.session.user._id,
      quantity: qty,
      unitPrice: price,
      totalPrice: total,
      transportCheck: !!transportCheck,
      paymenttype,
    });

    console.log("Saving sale:", sale);
    await sale.save();

    // Decrease stock quantity
    stock.quantity -= qty;
    await stock.save();

    res.redirect("/saleslist");
  } catch (error) {
    console.error("Error processing sale:", error.message);
    res.redirect("/addsales");
  }
});

// ================= Show Sales List =================
router.get("/saleslist", ensureaunthenticated, async (req, res) => {
  try {
    const sales = await salesModel.find().populate("salesAgent", "name");
    const currentUser = req.session.user;
    res.render("salestable", { sales, currentUser });
  } catch (error) {
    console.error(error.message);
    res.redirect("/");
  }
});

router.get("/getReceipt/:id", ensureaunthenticated, async (req, res) => {
  try {
    const sale = await salesModel.findOne({_id:req.params.id}).populate("salesAgent", "name");
    res.render("receipt", {sale});
  } catch (error) {
    console.error(error.message);
    res.status(400).send("Unable to find a sale.")
  }
});

module.exports = router;
