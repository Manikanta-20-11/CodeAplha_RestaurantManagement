const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: [true, 'Menu item name is required'],
            trim: true,  // Remove leading/trailing whitespace
        },
        description: {
            type: String,
            trim: true,
        },
        price: {
            type: Number,
            required: [true, 'Menu item price is required'],
            min: [0, 'Price must be a positive number'],
        },
        category: {
            type: String,
            required: true,
            enum: ['Starters', 'Main Courses', 'Desserts', 'Beverage', 'Snack'],
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        ingredients: [String], // e.g., ["Tomato", "Cheese", "Basil"]
    },
    {timestamps: true}

);

module.exports = mongoose.model('MenuItem', menuItemSchema);