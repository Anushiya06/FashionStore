const mongoose = require("mongoose");

const wishlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
    unique: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product is required"]
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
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
wishlistSchema.index({ user: 1 }); // Unique index already created by unique: true
wishlistSchema.index({ "items.product": 1 }); // For product lookups in wishlist
wishlistSchema.index({ updatedAt: -1 }); // For sorting by update time

// Method to add product to wishlist
wishlistSchema.methods.addItem = function(productId) {
  const exists = this.items.some(
    item => item.product.toString() === productId.toString()
  );
  
  if (!exists) {
    this.items.push({ product: productId });
    this.updatedAt = Date.now();
  }
  return this.save();
};

// Method to remove product from wishlist
wishlistSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(
    item => item.product.toString() !== productId.toString()
  );
  this.updatedAt = Date.now();
  return this.save();
};

// Method to check if product is in wishlist
wishlistSchema.methods.hasItem = function(productId) {
  return this.items.some(
    item => item.product.toString() === productId.toString()
  );
};

// Method to clear wishlist
wishlistSchema.methods.clearWishlist = function() {
  this.items = [];
  this.updatedAt = Date.now();
  return this.save();
};

module.exports = mongoose.model("Wishlist", wishlistSchema);


