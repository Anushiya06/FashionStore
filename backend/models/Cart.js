const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product is required"]
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"],
    max: [100, "Quantity cannot exceed 100"]
  },
  size: {
    type: String,
    required: [true, "Size is required"],
    uppercase: true
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
    unique: true
  },
  items: [cartItemSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
cartSchema.index({ user: 1 }); // Unique index already created by unique: true
cartSchema.index({ "items.product": 1 }); // For product lookups in cart
cartSchema.index({ updatedAt: -1 }); // For sorting by update time

// Virtual for total items count
cartSchema.virtual("totalItems").get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for total price
cartSchema.virtual("totalPrice").get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
});

// Method to add item to cart
cartSchema.methods.addItem = function(productId, size, quantity, price) {
  const existingItem = this.items.find(
    item => item.product.toString() === productId.toString() && item.size === size.toUpperCase()
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    if (existingItem.quantity > 100) existingItem.quantity = 100;
  } else {
    this.items.push({
      product: productId,
      size: size.toUpperCase(),
      quantity,
      price
    });
  }
  this.updatedAt = Date.now();
  return this.save();
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(itemId) {
  this.items = this.items.filter(item => item._id.toString() !== itemId.toString());
  this.updatedAt = Date.now();
  return this.save();
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = function(itemId, quantity) {
  const item = this.items.id(itemId);
  if (item) {
    item.quantity = Math.max(1, Math.min(100, quantity));
    this.updatedAt = Date.now();
  }
  return this.save();
};

// Method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.updatedAt = Date.now();
  return this.save();
};

// Ensure virtuals are included in JSON output
cartSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Cart", cartSchema);


