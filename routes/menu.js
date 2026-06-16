const express = require("express");
const router = express.Router();
const MenuItem = require("../models/MenuItem");

// @route  GET /api/menu
// @desc   Get all menu items (with optional category filter)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.isAvailable) filter.isAvailable = req.query.isAvailable === "true";

    const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

// @route  GET /api/menu/:id
// @desc   Get single menu item
router.get("/:id", async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Menu item not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/menu
// @desc   Add a new menu item
router.post("/", async (req, res, next) => {
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json({ success: true, message: "Menu item added", data: item });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/menu/:id
// @desc   Update a menu item
router.put("/:id", async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // new: return updated doc, runValidators: enforce schema rules
    );
    if (!item) return res.status(404).json({ success: false, message: "Menu item not found" });
    res.json({ success: true, message: "Menu item updated", data: item });
  } catch (err) {
    next(err);
  }
});

// @route  DELETE /api/menu/:id
// @desc   Delete a menu item
router.delete("/:id", async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Menu item not found" });
    res.json({ success: true, message: "Menu item deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;