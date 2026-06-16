const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: true,
      enum: ["kg", "grams", "liters", "ml", "pieces", "packets"],
    },
    lowStockThreshold: {
      type: Number,
      default: 10, // Alert when quantity falls below this
    },
    isLowStock: {
      type: Boolean,
      default: false,
    },
    pricePerUnit: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-calculate isLowStock before every save
inventorySchema.pre("save", function () {
  this.isLowStock = this.quantity <= this.lowStockThreshold;

});

module.exports = mongoose.model("Inventory", inventorySchema);