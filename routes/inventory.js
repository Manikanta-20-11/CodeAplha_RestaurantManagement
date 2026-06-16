const express = require("express");
const router = express.Router();
const Inventory = require("../models/Inventory");

// @route  GET /api/inventory
// @desc   Get all inventory items (filter low stock)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.lowStock === "true") filter.isLowStock = true;

    const items = await Inventory.find(filter).sort({ itemName: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/inventory
// @desc   Add a new inventory item
router.post("/", async (req, res, next) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ success: true, message: "Inventory item added", data: item });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/inventory/:id
// @desc   Update inventory quantity (restock)
router.put("/:id", async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    // Update fields
    Object.assign(item, req.body);
    await item.save(); // Using .save() so the pre("save") hook runs to update isLowStock

    res.json({ success: true, message: "Inventory updated", data: item });
  } catch (err) {
    next(err);
  }
});

// @route  DELETE /api/inventory/:id
// @desc   Remove an inventory item
router.delete("/:id", async (req, res, next) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, message: "Inventory item removed" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;