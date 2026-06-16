const express = require("express");
const router = express.Router();
const Table = require("../models/Table");

// @route  GET /api/tables
// @desc   Get all tables (filter by status)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const tables = await Table.find(filter).sort({ tableNumber: 1 });
    res.json({ success: true, count: tables.length, data: tables });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/tables
// @desc   Add a new table
router.post("/", async (req, res, next) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json({ success: true, message: "Table added", data: table });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/tables/:id/status
// @desc   Update table status (available/occupied/reserved/maintenance)
router.put("/:id/status", async (req, res, next) => {
  try {
    const { status } = req.body;
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    res.json({ success: true, message: `Table marked as ${status}`, data: table });
  } catch (err) {
    next(err);
  }
});

// @route  DELETE /api/tables/:id
// @desc   Remove a table
router.delete("/:id", async (req, res, next) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    res.json({ success: true, message: "Table removed" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;