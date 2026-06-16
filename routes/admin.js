const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const MenuItem = require("../models/MenuItem");

// @route  GET /api/admin/sales
// @desc   Daily sales report
router.get("/sales", async (req, res, next) => {
  try {
    // Default to today if no date provided
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    // Get all completed + paid orders for that day
    const orders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      status: "completed",
      paymentStatus: "paid",
    }).populate("items.menuItem", "name category");

    // Calculate totals
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;

    // Best selling items
    const itemSales = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const name = item.menuItem?.name || "Unknown";
        if (!itemSales[name]) itemSales[name] = { quantity: 0, revenue: 0 };
        itemSales[name].quantity += item.quantity;
        itemSales[name].revenue += item.priceAtOrder * item.quantity;
      });
    });

    const topItems = Object.entries(itemSales)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5); // Top 5

    res.json({
      success: true,
      report: {
        date: startOfDay.toDateString(),
        totalOrders,
        totalRevenue,
        topSellingItems: topItems,
        orders,
      },
    });
  } catch (err) {
    next(err);
  }
});

// @route  GET /api/admin/stock-alerts
// @desc   Get low stock inventory items
router.get("/stock-alerts", async (req, res, next) => {
  try {
    const lowStockItems = await Inventory.find({ isLowStock: true });
    res.json({
      success: true,
      count: lowStockItems.length,
      message: lowStockItems.length
        ? "⚠️ These items need restocking!"
        : "✅ All stock levels are healthy",
      data: lowStockItems,
    });
  } catch (err) {
    next(err);
  }
});

// @route  GET /api/admin/dashboard
// @desc   Quick overview stats
router.get("/dashboard", async (req, res, next) => {
  try {
    const [totalMenuItems, totalOrders, pendingOrders, lowStockCount] = await Promise.all([
      MenuItem.countDocuments({ isAvailable: true }),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["pending", "preparing"] } }),
      Inventory.countDocuments({ isLowStock: true }),
    ]);

    // Today's revenue
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));
    const todayOrders = await Order.find({
      createdAt: { $gte: start, $lte: end },
      paymentStatus: "paid",
    });
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      success: true,
      dashboard: {
        availableMenuItems: totalMenuItems,
        totalOrders,
        pendingOrders,
        lowStockAlerts: lowStockCount,
        todayRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;