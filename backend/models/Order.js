const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product is required"]
  },
  name: {
    type: String,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  size: {
    type: String,
    required: [true, "Size is required"],
    uppercase: true
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  total: {
    type: Number,
    required: true,
    min: [0, "Total cannot be negative"]
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Seller is required"]
  }
}, { _id: true });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"]
  },
  items: [orderItemSchema],
  shippingAddress: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: "India" },
    landmark: String
  },
  paymentMethod: {
    type: String,
    enum: ["card", "upi", "cod", "wallet"],
    required: [true, "Payment method is required"]
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "completed", "failed", "refunded"],
    default: "pending"
  },
  paymentId: {
    type: String,
    trim: true
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, "Subtotal cannot be negative"]
  },
  shipping: {
    type: Number,
    default: 0,
    min: [0, "Shipping cannot be negative"]
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, "Discount cannot be negative"]
  },
  tax: {
    type: Number,
    default: 0,
    min: [0, "Tax cannot be negative"]
  },
  total: {
    type: Number,
    required: true,
    min: [0, "Total cannot be negative"]
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"],
    default: "pending"
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  estimatedDelivery: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancellationReason: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    maxlength: [500, "Notes cannot exceed 500 characters"]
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
orderSchema.index({ user: 1, createdAt: -1 }); // For user order history
orderSchema.index({ orderNumber: 1 }); // Unique index already created
orderSchema.index({ status: 1, createdAt: -1 }); // For order status filtering
orderSchema.index({ paymentStatus: 1 }); // For payment status filtering
orderSchema.index({ trackingNumber: 1 }); // For tracking lookups
orderSchema.index({ createdAt: -1 }); // For recent orders

// Pre-save middleware to generate order number
orderSchema.pre("save", async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model("Order").countDocuments();
    this.orderNumber = `ORD${Date.now()}${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

// Method to calculate totals
orderSchema.methods.calculateTotals = function() {
  this.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
  this.total = this.subtotal + this.shipping + this.tax - this.discount;
  return this;
};

// Method to update status
orderSchema.methods.updateStatus = function(newStatus, reason = null) {
  this.status = newStatus;
  if (newStatus === "delivered") {
    this.deliveredAt = Date.now();
  } else if (newStatus === "cancelled") {
    this.cancelledAt = Date.now();
    this.cancellationReason = reason;
  }
  this.updatedAt = Date.now();
  return this.save();
};

module.exports = mongoose.model("Order", orderSchema);


