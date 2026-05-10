const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"]
  },
  type: {
    type: String,
    enum: ["home", "work", "other"],
    default: "home"
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  firstName: {
    type: String,
    required: [true, "First name is required"],
    trim: true,
    maxlength: [50, "First name cannot exceed 50 characters"]
  },
  lastName: {
    type: String,
    required: [true, "Last name is required"],
    trim: true,
    maxlength: [50, "Last name cannot exceed 50 characters"]
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    trim: true
  },
  addressLine1: {
    type: String,
    required: [true, "Address line 1 is required"],
    trim: true,
    maxlength: [200, "Address line 1 cannot exceed 200 characters"]
  },
  addressLine2: {
    type: String,
    trim: true,
    maxlength: [200, "Address line 2 cannot exceed 200 characters"]
  },
  city: {
    type: String,
    required: [true, "City is required"],
    trim: true,
    maxlength: [100, "City cannot exceed 100 characters"]
  },
  state: {
    type: String,
    required: [true, "State is required"],
    trim: true,
    maxlength: [100, "State cannot exceed 100 characters"]
  },
  postalCode: {
    type: String,
    required: [true, "Postal code is required"],
    trim: true,
    maxlength: [20, "Postal code cannot exceed 20 characters"]
  },
  country: {
    type: String,
    required: [true, "Country is required"],
    trim: true,
    default: "India",
    maxlength: [100, "Country cannot exceed 100 characters"]
  },
  landmark: {
    type: String,
    trim: true,
    maxlength: [200, "Landmark cannot exceed 200 characters"]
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
addressSchema.index({ user: 1 }); // For user address lookups
addressSchema.index({ user: 1, isDefault: 1 }); // For default address lookup
addressSchema.index({ user: 1, type: 1 }); // For address type filtering

// Pre-save middleware to ensure only one default address per user
addressSchema.pre("save", async function(next) {
  if (this.isDefault && this.isModified("isDefault")) {
    await mongoose.model("Address").updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

module.exports = mongoose.model("Address", addressSchema);


