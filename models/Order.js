const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MenuItem",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  priceAtOrder: {
    type: Number,
    required: true, // Snapshot of price — in case menu price changes later
  },
});

const orderSchema = new mongoose.Schema(
  {
    tableId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Table",
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    items: [orderItemSchema], // Array of sub-documents
    totalAmount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "preparing", "served", "completed", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "upi"],
    },
  },
  { timestamps: true }
);

// Auto-calculate totalAmount before saving
orderSchema.pre("save", function () {
  this.totalAmount = this.items.reduce((sum, item) => {
    return sum + item.priceAtOrder * item.quantity;
  }, 0);
  
});

module.exports = mongoose.model("Order", orderSchema);