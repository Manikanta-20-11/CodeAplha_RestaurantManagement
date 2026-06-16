const express = require("express");
const router = express.Router();
const Reservation = require("../models/Reservation");
const Table = require("../models/Table");

// @route  GET /api/reservations
// @desc   Get all reservations
router.get("/", async (req, res, next) => {
  try {
    const reservations = await Reservation.find()
      .populate("tableId", "tableNumber capacity location") // fetch table details
      .sort({ date: 1 });
    res.json({ success: true, count: reservations.length, data: reservations });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/reservations
// @desc   Make a new reservation + mark table as reserved
router.post("/", async (req, res, next) => {
  try {
    const table = await Table.findById(req.body.tableId);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });

    // Check if table is available
    if (table.status !== "available") {
      return res.status(400).json({
        success: false,
        message: `Table is currently ${table.status}. Choose another table.`,
      });
    }

    // Check guest count vs table capacity
    if (req.body.guestCount > table.capacity) {
      return res.status(400).json({
        success: false,
        message: `Table capacity is ${table.capacity}. Your guest count exceeds it.`,
      });
    }

    // Create reservation
    const reservation = await Reservation.create(req.body);

    // Mark table as reserved
    table.status = "reserved";
    await table.save();

    res.status(201).json({ success: true, message: "Reservation confirmed", data: reservation });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/reservations/:id/cancel
// @desc   Cancel a reservation + free up the table
router.put("/:id/cancel", async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: "Reservation not found" });

    if (reservation.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Already cancelled" });
    }

    reservation.status = "cancelled";
    await reservation.save();

    // Free up the table
    await Table.findByIdAndUpdate(reservation.tableId, { status: "available" });

    res.json({ success: true, message: "Reservation cancelled, table is now available" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;