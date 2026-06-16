const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Table = require("../models/Table");

// @route  GET /api/orders
// @desc   Get all orders
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const orders = await Order.find(filter)
      .populate("tableId", "tableNumber")
      .populate("items.menuItem", "name price category")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/orders
// @desc   Place a new order + mark table occupied
router.post("/", async (req, res, next) => {
  try {
    const { tableId, customerName, items } = req.body;

    // Validate table
    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });

    // Build order items — fetch current price from DB for each item
    const orderItems = [];
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ success: false, message: `Menu item ${item.menuItem} not found` });
      }
      if (!menuItem.isAvailable) {
        return res.status(400).json({ success: false, message: `${menuItem.name} is currently unavailable` });
      }
      orderItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        priceAtOrder: menuItem.price, // snapshot current price
      });
    }

    // Create the order (pre-save hook will calculate totalAmount)
    const order = await Order.create({ tableId, customerName, items: orderItems });

    // Mark table as occupied
    table.status = "occupied";
    await table.save();

    // Populate and return
    const populated = await order.populate([
      { path: "tableId", select: "tableNumber" },
      { path: "items.menuItem", select: "name price" },
    ]);

    res.status(201).json({ success: true, message: "Order placed successfully", data: populated });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/orders/:id/status
// @desc   Update order status (preparing → served → completed)
router.put("/:id/status", async (req, res, next) => {
  try {
    const { status, paymentStatus, paymentMethod } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (paymentMethod) order.paymentMethod = paymentMethod;
    await order.save();

    // If order completed + paid → free the table
    if (order.status === "completed" && order.paymentStatus === "paid") {
      await Table.findByIdAndUpdate(order.tableId, { status: "available" });
    }

    res.json({ success: true, message: "Order updated", data: order });
  } catch (err) {
    next(err);
  }
});

// @route  DELETE /api/orders/:id
// @desc   Cancel an order
router.delete("/:id", async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.status = "cancelled";
    await order.save();

    // Free the table
    await Table.findByIdAndUpdate(order.tableId, { status: "available" });

    res.json({ success: true, message: "Order cancelled" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;