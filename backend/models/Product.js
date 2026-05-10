const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Product name is required"],
    trim: true,
    maxlength: [200, "Product name cannot exceed 200 characters"]
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, "Description cannot exceed 2000 characters"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  originalPrice: {
    type: Number,
    min: [0, "Original price cannot be negative"]
  },
  category: {
    type: String,
    required: [true, "Category is required"],
    enum: ["men", "women", "kids"],
    lowercase: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  images: [{
    type: String,
    required: true
  }],
  sizes: [{
    size: {
      type: String,
      required: true,
      uppercase: true
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"]
    }
  }],
  colors: [{
    type: String,
    trim: true
  }],
  brand: {
    type: String,
    trim: true
  },
  sku: {
    type: String,
    unique: true,
    sparse: true, // Allows null values but enforces uniqueness for non-null values
    trim: true
  },
  trending: {
    type: Boolean,
    default: false
  },
  featured: {
    type: Boolean,
    default: false
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Seller is required"]
  },
  isApproved: {
    type: Boolean,
    default: false
  },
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
productSchema.index({ category: 1, isActive: 1 }); // For category filtering
productSchema.index({ trending: 1, isActive: 1 }); // For trending products
productSchema.index({ featured: 1, isActive: 1 }); // For featured products
productSchema.index({ "rating.average": -1 }); // For sorting by rating
productSchema.index({ price: 1 }); // For price range queries
productSchema.index({ createdAt: -1 }); // For new arrivals
productSchema.index({ name: "text", description: "text", tags: "text" }); // Text search index
productSchema.index({ sku: 1 }); // For SKU lookups

// Virtual for discount percentage
productSchema.virtual("discountPercentage").get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Method to check if product is in stock
productSchema.methods.isInStock = function(size) {
  if (!size) return this.sizes.some(s => s.stock > 0);
  const sizeObj = this.sizes.find(s => s.size === size.toUpperCase());
  return sizeObj && sizeObj.stock > 0;
};

// Method to get available sizes
productSchema.methods.getAvailableSizes = function() {
  return this.sizes.filter(s => s.stock > 0).map(s => s.size);
};

module.exports = mongoose.model("Product", productSchema);


