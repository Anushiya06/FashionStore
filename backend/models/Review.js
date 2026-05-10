const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"]
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product is required"]
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order"
  },
  rating: {
    type: Number,
    required: [true, "Overall rating is required"],
    min: [1, "Rating must be at least 1"],
    max: [5, "Rating cannot exceed 5"]
  },
  qualityRating: {
    type: Number,
    default: 5,
    min: 1,
    max: 5
  },
  valueRating: {
    type: Number,
    default: 5,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    trim: true,
    maxlength: [200, "Title cannot exceed 200 characters"]
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, "Comment cannot exceed 1000 characters"]
  },
  images: [{
    type: String
  }],
  isVerifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpful: {
    count: {
      type: Number,
      default: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }]
  },
  isApproved: {
    type: Boolean,
    default: true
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
reviewSchema.index({ product: 1, createdAt: -1 }); // For product reviews
reviewSchema.index({ user: 1, product: 1 }, { unique: true }); // One review per user per product
reviewSchema.index({ rating: -1 }); // For sorting by rating
reviewSchema.index({ isApproved: 1 }); // For filtering approved reviews

// Pre-save middleware to update product rating
reviewSchema.post("save", async function() {
  const Product = mongoose.model("Product");
  const reviews = await mongoose.model("Review").find({ 
    product: this.product, 
    isApproved: true 
  });
  
  if (reviews.length > 0) {
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(this.product, {
      "rating.average": Math.round(avgRating * 10) / 10,
      "rating.count": reviews.length
    });
  }
});

// Pre-remove middleware to update product rating
reviewSchema.post("findOneAndDelete", async function(doc) {
  if (doc) {
    const Product = mongoose.model("Product");
    const reviews = await mongoose.model("Review").find({ 
      product: doc.product, 
      isApproved: true 
    });
    
    if (reviews.length > 0) {
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      await Product.findByIdAndUpdate(doc.product, {
        "rating.average": Math.round(avgRating * 10) / 10,
        "rating.count": reviews.length
      });
    } else {
      await Product.findByIdAndUpdate(doc.product, {
        "rating.average": 0,
        "rating.count": 0
      });
    }
  }
});

module.exports = mongoose.model("Review", reviewSchema);


