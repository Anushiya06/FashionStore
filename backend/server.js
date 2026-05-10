/**
 * Fashion E-commerce Backend Server
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * This server handles all API endpoints for the fashion e-commerce application
 * Uses the new normalized database structure for better performance
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// Import all models from centralized index
const { User, Product, Cart, Address, Order, Wishlist, Review } = require("./models");
const sellerController = require("./controllers/sellerController");
const adminController = require("./controllers/adminController");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// CORS configuration - allows frontend to communicate with backend
const allowedOrigins = ["http://localhost:5173", "http://localhost:5175", "http://localhost:3000"];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for development
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true
}));

app.use(express.json()); // Parse JSON request bodies

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
})
.then(() => console.log("✅ MongoDB connected successfully"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// ============================================
// MIDDLEWARE
// ============================================

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user info to request
 */
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    // Fetch full user from database to get latest role
    const user = await User.findById(verified.id);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    req.user = {
      id: user._id,
      email: user.email,
      role: user.role
    };
    next();
  } catch (err) {
    res.status(400).json({ error: "Invalid token" });
  }
};

/**
 * Seller Middleware - Checks if user is seller
 */
const isSeller = (req, res, next) => {
  if (req.user && req.user.role === "seller") {
    next();
  } else {
    res.status(403).json({ error: "Access denied. Seller privileges required." });
  }
};

/**
 * Admin Middleware - Checks if user is admin
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ error: "Access denied. Admin privileges required." });
  }
};

// ============================================
// AUTHENTICATION ROUTES
// ============================================

/**
 * POST /api/signup
 * Register a new user
 */
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password, phone, role = "user" } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    // Validate role
    if (role && !["user", "seller"].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be 'user' or 'seller'" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    // Hash password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user with specified role
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone: phone || "",
      role: role
    });

    // Only create cart and wishlist for regular users
    if (role === "user") {
      // Create empty cart for new user
      await Cart.create({ user: newUser._id, items: [] });

      // Create empty wishlist for new user
      await Wishlist.create({ user: newUser._id, items: [] });
    }

    res.status(201).json({ 
      message: "Signup successful. Please login.",
      userId: newUser._id,
      role: newUser.role
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Signup error", details: err.message });
  }
});

/**
 * POST /api/login
 * Login user and return JWT token
 */
app.post("/api/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // If role is specified, verify user has that role
    if (role && user.role !== role) {
      return res.status(403).json({ error: `Access denied. This account is not a ${role}.` });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token with role included
    const token = jwt.sign({ 
      id: user._id, 
      email: user.email,
      role: user.role 
    }, JWT_SECRET, { 
      expiresIn: "24h" 
    });

    res.json({ 
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login error", details: err.message });
  }
});

// TEST ENDPOINT
app.get("/api/health", (req, res) => res.json({ status: "ok", message: "API is reachable" }));

// ============================================
// SELLER ROUTES
// ============================================

app.get("/api/seller/stats", authenticate, isSeller, sellerController.getDashboardStats);
app.get("/api/seller/products", authenticate, isSeller, sellerController.getSellerProducts);
app.post("/api/seller/products", authenticate, isSeller, sellerController.addProduct);
app.put("/api/seller/products/:productId", authenticate, isSeller, sellerController.updateProduct);
app.get("/api/seller/orders", authenticate, isSeller, sellerController.getSellerOrders);
app.put("/api/seller/orders/:orderId/status", authenticate, isSeller, sellerController.updateOrderStatus);

// ============================================
// ADMIN ROUTES
// ============================================

app.get("/api/admin/stats", authenticate, isAdmin, adminController.getDashboardStats);
app.get("/api/admin/users", authenticate, isAdmin, adminController.getAllUsers);
app.put("/api/admin/users/:userId/status", authenticate, isAdmin, adminController.updateUserStatus);
app.get("/api/admin/products", authenticate, isAdmin, adminController.getAllProducts);
app.put("/api/admin/products/:productId/approve", authenticate, isAdmin, adminController.approveProduct);
app.delete("/api/admin/products/:productId", authenticate, isAdmin, adminController.deleteProduct);
app.get("/api/admin/orders", authenticate, isAdmin, adminController.getAllOrders);
app.put("/api/admin/orders/:orderId/status", authenticate, isAdmin, adminController.updateOrderStatus);

// ============================================
// PRODUCT ROUTES
// ============================================

/**
 * GET /api/products
 * Get all products with optional filters
 */
app.get("/api/products", async (req, res) => {
  try {
    const { category, trending, featured, search, page = 1, limit = 20 } = req.query;
    
    // Build query object
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (trending === "true") query.trending = true;
    if (featured === "true") query.featured = true;
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Fetch products
    const products = await Product.find(query)
      .sort(search ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Product.countDocuments(query);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Error fetching products", details: err.message });
  }
});

/**
 * GET /api/products/trending
 * Get trending products
 */
app.get("/api/products/trending", async (req, res) => {
  try {
    const products = await Product.find({ trending: true, isActive: true })
      .limit(8)
      .lean();
    
    res.json(products);
  } catch (err) {
    console.error("Error fetching trending products:", err);
    res.status(500).json({ error: "Error fetching trending products", details: err.message });
  }
});

/**
 * GET /api/products/:productId
 * Get single product by ID
 */
app.get("/api/products/:productId", async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    res.json(product);
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ error: "Error fetching product", details: err.message });
  }
});

// ============================================
// REVIEW ROUTES
// ============================================

/**
 * GET /api/products/:productId/reviews
 * Get all reviews for a product
 */
app.get("/api/products/:productId/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ 
      product: req.params.productId,
      isApproved: true 
    })
    .sort({ createdAt: -1 })
    .populate("user", "name");
    
    res.json(reviews);
  } catch (err) {
    console.error("Error fetching reviews:", err);
    res.status(500).json({ error: "Error fetching reviews", details: err.message });
  }
});

/**
 * POST /api/products/:productId/reviews
 * Add a new review
 */
app.post("/api/products/:productId/reviews", authenticate, async (req, res) => {
  try {
    const { rating, qualityRating, valueRating, comment, title } = req.body;
    const { productId } = req.params;

    if (!rating) {
      return res.status(400).json({ error: "Overall rating is required" });
    }

    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({ 
      user: req.user.id, 
      product: productId 
    });

    if (existingReview) {
      return res.status(400).json({ error: "You have already reviewed this product" });
    }

    const review = await Review.create({
      user: req.user.id,
      product: productId,
      rating,
      qualityRating: qualityRating || rating,
      valueRating: valueRating || rating,
      comment: comment || "",
      title: title || "",
      isVerifiedPurchase: true // Simplify for demo
    });

    res.status(201).json(review);
  } catch (err) {
    console.error("Error adding review:", err);
    res.status(500).json({ error: "Error adding review", details: err.message });
  }
});

// ============================================
// CART ROUTES
// ============================================

/**
 * GET /api/cart
 * Get user's cart
 */
app.get("/api/cart", authenticate, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate("items.product", "name images price category");
    
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }
    
    res.json(cart);
  } catch (err) {
    console.error("Error fetching cart:", err);
    res.status(500).json({ error: "Error fetching cart", details: err.message });
  }
});

/**
 * POST /api/cart
 * Add item to cart
 */
app.post("/api/cart", authenticate, async (req, res) => {
  try {
    const { productId, size, quantity = 1 } = req.body;
    
    if (!productId || !size) {
      return res.status(400).json({ error: "Product ID and size are required" });
    }
    
    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    // Check stock availability
    if (!product.isInStock(size)) {
      return res.status(400).json({ error: "Selected size is out of stock" });
    }
    
    // Get or create cart
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }
    
    // Add item to cart
    await cart.addItem(productId, size, parseInt(quantity), product.price);
    
    // Populate and return cart
    await cart.populate("items.product", "name images price category");
    
    res.json(cart);
  } catch (err) {
    console.error("Error adding to cart:", err);
    res.status(500).json({ error: "Error adding to cart", details: err.message });
  }
});

/**
 * PUT /api/cart/:itemId
 * Update cart item quantity
 */
app.put("/api/cart/:itemId", authenticate, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.updateItemQuantity(itemId, parseInt(quantity));
    await cart.populate("items.product", "name images price category");
    
    res.json(cart);
  } catch (err) {
    console.error("Error updating cart:", err);
    res.status(500).json({ error: "Error updating cart", details: err.message });
  }
});

/**
 * DELETE /api/cart/:itemId
 * Remove item from cart
 */
app.delete("/api/cart/:itemId", authenticate, async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.removeItem(itemId);
    await cart.populate("items.product", "name images price category");
    
    res.json(cart);
  } catch (err) {
    console.error("Error removing from cart:", err);
    res.status(500).json({ error: "Error removing from cart", details: err.message });
  }
});

/**
 * DELETE /api/cart
 * Clear entire cart
 */
app.delete("/api/cart", authenticate, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.clearCart();
    res.json({ message: "Cart cleared successfully" });
  } catch (err) {
    console.error("Error clearing cart:", err);
    res.status(500).json({ error: "Error clearing cart", details: err.message });
  }
});

// ============================================
// ORDER ROUTES
// ============================================

/**
 * POST /api/orders
 * Create order from cart
 */
app.post("/api/orders", authenticate, async (req, res) => {
  try {
    const { shippingAddressId, paymentMethod = "cod" } = req.body;
    
    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }
    
    // Get shipping address
    const address = await Address.findById(shippingAddressId);
    if (!address) {
      return res.status(404).json({ error: "Shipping address not found" });
    }
    
    // Create order items (snapshot of product data at time of order)
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images[0] || "",
      size: item.size,
      quantity: item.quantity,
      price: item.price,
      total: item.price * item.quantity
    }));
    
    // Calculate totals
    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const shipping = subtotal > 1000 ? 0 : 50; // Free shipping above ₹1000
    const tax = Math.round(subtotal * 0.18); // 18% GST
    const total = subtotal + shipping + tax;
    
    // Create order
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      shippingAddress: {
        firstName: address.firstName,
        lastName: address.lastName,
        phone: address.phone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
        landmark: address.landmark
      },
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "completed",
      subtotal,
      shipping,
      tax,
      total,
      status: "pending"
    });
    
    order.calculateTotals();
    await order.save();
    
    // Clear cart after successful order
    await cart.clearCart();
    
    // Populate order for response
    await order.populate("items.product", "name images");
    
    res.status(201).json(order);
  } catch (err) {
    console.error("Error creating order:", err);
    res.status(500).json({ error: "Error creating order", details: err.message });
  }
});

/**
 * GET /api/orders
 * Get user's orders
 */
app.get("/api/orders", authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.product", "name images");
    
    res.json(orders);
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ error: "Error fetching orders", details: err.message });
  }
});

/**
 * GET /api/orders/:orderId
 * Get single order by ID
 */
app.get("/api/orders/:orderId", authenticate, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user.id
    }).populate("items.product", "name images description");
    
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    
    res.json(order);
  } catch (err) {
    console.error("Error fetching order:", err);
    res.status(500).json({ error: "Error fetching order", details: err.message });
  }
});

// ============================================
// ADDRESS ROUTES
// ============================================

/**
 * GET /api/addresses
 * Get user's addresses
 */
app.get("/api/addresses", authenticate, async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.id })
      .sort({ isDefault: -1, createdAt: -1 });
    
    res.json(addresses);
  } catch (err) {
    console.error("Error fetching addresses:", err);
    res.status(500).json({ error: "Error fetching addresses", details: err.message });
  }
});

/**
 * POST /api/addresses
 * Create new address
 */
app.post("/api/addresses", authenticate, async (req, res) => {
  try {
    const addressData = {
      ...req.body,
      user: req.user.id
    };
    
    const address = await Address.create(addressData);
    res.status(201).json(address);
  } catch (err) {
    console.error("Error creating address:", err);
    res.status(500).json({ error: "Error creating address", details: err.message });
  }
});

/**
 * PUT /api/addresses/:addressId
 * Update address
 */
app.put("/api/addresses/:addressId", authenticate, async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      { _id: req.params.addressId, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!address) {
      return res.status(404).json({ error: "Address not found" });
    }
    
    res.json(address);
  } catch (err) {
    console.error("Error updating address:", err);
    res.status(500).json({ error: "Error updating address", details: err.message });
  }
});

/**
 * DELETE /api/addresses/:addressId
 * Delete address
 */
app.delete("/api/addresses/:addressId", authenticate, async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.addressId,
      user: req.user.id
    });
    
    if (!address) {
      return res.status(404).json({ error: "Address not found" });
    }
    
    res.json({ message: "Address deleted successfully" });
  } catch (err) {
    console.error("Error deleting address:", err);
    res.status(500).json({ error: "Error deleting address", details: err.message });
  }
});

/**
 * PUT /api/addresses/:addressId/default
 * Set address as default
 */
app.put("/api/addresses/:addressId/default", authenticate, async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      { _id: req.params.addressId, user: req.user.id },
      { isDefault: true },
      { new: true }
    );
    
    if (!address) {
      return res.status(404).json({ error: "Address not found" });
    }
    
    res.json(address);
  } catch (err) {
    console.error("Error setting default address:", err);
    res.status(500).json({ error: "Error setting default address", details: err.message });
  }
});

// ============================================
// WISHLIST ROUTES
// ============================================

/**
 * GET /api/wishlist
 * Get user's wishlist
 */
app.get("/api/wishlist", authenticate, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.id })
      .populate("items.product");
    
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, items: [] });
    }
    
    res.json(wishlist);
  } catch (err) {
    console.error("Error fetching wishlist:", err);
    res.status(500).json({ error: "Error fetching wishlist", details: err.message });
  }
});

/**
 * POST /api/wishlist
 * Add product to wishlist
 */
app.post("/api/wishlist", authenticate, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ error: "Product ID is required" });
    }
    
    // Verify product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    // Get or create wishlist
    let wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, items: [] });
    }
    
    // Add product to wishlist
    await wishlist.addItem(productId);
    await wishlist.populate("items.product");
    
    res.json(wishlist);
  } catch (err) {
    console.error("Error adding to wishlist:", err);
    res.status(500).json({ error: "Error adding to wishlist", details: err.message });
  }
});

/**
 * DELETE /api/wishlist/:productId
 * Remove product from wishlist
 */
app.delete("/api/wishlist/:productId", authenticate, async (req, res) => {
  try {
    const { productId } = req.params;
    
    const wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      return res.status(404).json({ error: "Wishlist not found" });
    }
    
    await wishlist.removeItem(productId);
    await wishlist.populate("items.product");
    
    res.json(wishlist);
  } catch (err) {
    console.error("Error removing from wishlist:", err);
    res.status(500).json({ error: "Error removing from wishlist", details: err.message });
  }
});

// ============================================
// PROFILE ROUTES
// ============================================

/**
 * GET /api/profile
 * Get user profile
 */
app.get("/api/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const defaultAddress = await Address.findOne({ user: req.user.id, isDefault: true });
    
    res.json({
      ...user.toObject(),
      defaultAddress: defaultAddress || null
    });
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ error: "Error fetching profile", details: err.message });
  }
});

/**
 * PUT /api/profile
 * Update user profile
 */
app.put("/api/profile", authenticate, async (req, res) => {
  try {
    const { name, phone } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone },
      { new: true, runValidators: true }
    ).select("-password");
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json(user);
  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ error: "Error updating profile", details: err.message });
  }
});

// SELLER ROUTES MOVED UP

// ============================================
// INITIALIZE SAMPLE PRODUCTS
// ============================================

/**
 * Initialize sample products if database is empty
 * This runs once when server starts
 */
const initializeProducts = async () => {
  try {
    // Check if we need to seed (re-seed if count is low or empty)
    const count = await Product.countDocuments();
    
    // We want to force a re-seed to ensure all new products are added.
    // In a production app, you'd check differently, but for this demo/dev:
    if (count < 20) {
      console.log("⚠️ Database appears incomplete. Re-seeding with full catalog...");
      
      // Clear existing products to avoid duplicates during dev iterations
      await Product.deleteMany({});
      
      // Find or create a default seller for initial catalog
      let systemSeller = await User.findOne({ role: "seller" });
      if (!systemSeller) {
        // Create a default seller if none exists
        const hashedPassword = await bcrypt.hash("seller123", 10);
        systemSeller = await User.create({
          name: "Fashion Hub Seller",
          email: "seller@fashion.com",
          password: hashedPassword,
          role: "seller",
          phone: "9876543210"
        });
      }
      
      const fullCatalog = [
        // --- MEN ---
        {
          name: "Urban Street Jacket",
          price: 2499,
          originalPrice: 3999,
          description: "Premium quality street wear jacket with modern fit. Features multiple pockets and durable fabric.",
          category: "men",
          images: ["/m1.jpg"],
          sizes: [{ size: "M", stock: 10 }, { size: "L", stock: 15 }, { size: "XL", stock: 5 }],
          trending: true,
          featured: true
        },
        {
          name: "Classic Denim Shirt",
          price: 1299,
          originalPrice: 1999,
          description: "Timeless denim shirt perfect for casual outings. 100% cotton.",
          category: "men",
          images: ["/m2.jpg"],
          sizes: [{ size: "S", stock: 10 }, { size: "M", stock: 20 }, { size: "L", stock: 15 }],
          trending: true
        },
        {
          name: "Casual Slim Fit Chinos",
          price: 1599,
          originalPrice: 2299,
          description: "Stretchable chinos offering both comfort and style. Ideal for office or weekend wear.",
          category: "men",
          images: ["/m4.jpg"],
          sizes: [{ size: "30", stock: 8 }, { size: "32", stock: 12 }, { size: "34", stock: 10 }]
        },
        {
          name: "Summer Graphic Tee",
          price: 699,
          description: "Lightweight cotton tee with unique graphic print. Perfect for summer.",
          category: "men",
          images: ["/m5.jpg"],
          sizes: [{ size: "S", stock: 20 }, { size: "M", stock: 25 }, { size: "L", stock: 18 }],
          trending: true
        },
        {
          name: "Formal Business Suit",
          price: 7999,
          originalPrice: 12999,
          description: "Elegant two-piece suit for formal occasions. Premium Italian fabric.",
          category: "men",
          images: ["/m7.jpg"],
          sizes: [{ size: "38", stock: 3 }, { size: "40", stock: 5 }, { size: "42", stock: 2 }],
          featured: true
        },
        {
          name: "Weekend Bomber Jacket",
          price: 3299,
          originalPrice: 4599,
          description: "Stylish bomber jacket to elevate your casual look. Water-resistant outer layer.",
          category: "men",
          images: ["/m8.jpg"],
          sizes: [{ size: "M", stock: 8 }, { size: "L", stock: 10 }],
          trending: true
        },

        // --- WOMEN ---
        {
          name: "Elegant Evening Gown",
          price: 4599,
          originalPrice: 6999,
          description: "Stunning floor-length gown with intricate beadwork. Make a statement at any party.",
          category: "women",
          images: ["/w1.jpeg"],
          sizes: [{ size: "S", stock: 4 }, { size: "M", stock: 6 }, { size: "L", stock: 3 }],
          featured: true,
          trending: true
        },
        {
          name: "Floral Summer Dress",
          price: 1899,
          description: "Breezy floral dress made from sustainable viscose. Perfect for beach days.",
          category: "women",
          images: ["/w1.jpg"],
          sizes: [{ size: "XS", stock: 5 }, { size: "S", stock: 10 }, { size: "M", stock: 8 }],
          trending: true
        },
        {
          name: "Chic Office Blazer",
          price: 2999,
          originalPrice: 4499,
          description: "Tailored blazer for the modern professional woman. Versatile enough for day to night.",
          category: "women",
          images: ["/w3.jpg"],
          sizes: [{ size: "S", stock: 8 }, { size: "M", stock: 12 }, { size: "L", stock: 8 }]
        },
        {
          name: "High Waist Palazzo",
          price: 1499,
          description: "Comfortable wide-leg palazzos. Pairs perfectly with crop tops or formal shirts.",
          category: "women",
          images: ["/w3.webp"],
          sizes: [{ size: "S", stock: 10 }, { size: "M", stock: 15 }],
          trending: true
        },
        {
          name: "Boho Maxi Skirt",
          price: 1699,
          originalPrice: 2299,
          description: "Flowy maxi skirt with bohemian prints. Elastic waistband for comfort.",
          category: "women",
          images: ["/w4.jpg"],
          sizes: [{ size: "Free Size", stock: 20 }]
        },
        {
          name: "Designer Silk Saree",
          price: 8999,
          originalPrice: 15999,
          description: "Authentic silk saree with hand-woven zari border. A masterpiece of craftsmanship.",
          category: "women",
          images: ["/w8.jpg"],
          sizes: [{ size: "Free Size", stock: 5 }],
          featured: true
        },

        // --- KIDS ---
        {
          name: "Kids Denim Dungaree",
          price: 1299,
          description: "Cute and durable dungarees for playtime.",
          category: "kids",
          images: ["/k1.jpeg"],
          sizes: [{ size: "2-3Y", stock: 10 }, { size: "4-5Y", stock: 10 }]
        },
        {
          name: "Cotton Printed Frock",
          price: 899,
          originalPrice: 1299,
          description: "Soft cotton frock with vibrant prints.",
          category: "kids",
          images: ["/k2.jpeg"],
          sizes: [{ size: "3-4Y", stock: 15 }, { size: "5-6Y", stock: 12 }],
          trending: true
        },
        {
          name: "Party Wear Suit",
          price: 2499,
          description: "Complete formal set for your little gentleman.",
          category: "kids",
          images: ["/k3.jpg"],
          sizes: [{ size: "4-5Y", stock: 6 }, { size: "6-7Y", stock: 8 }],
          featured: true
        },
        {
          name: "Casual Shorts Set",
          price: 999,
          description: "Comfortable t-shirt and shorts combo for summer.",
          category: "kids",
          images: ["/k4.jpg"],
          sizes: [{ size: "3-4Y", stock: 20 }, { size: "5-6Y", stock: 18 }]
        },
        {
          name: "Winter Fleece Jacket",
          price: 1599,
          originalPrice: 2299,
          description: "Warm fleece jacket to keep them cozy.",
          category: "kids",
          images: ["/k5.jpg"],
          sizes: [{ size: "4-5Y", stock: 10 }, { size: "6-7Y", stock: 10 }],
          trending: true
        },
        {
          name: "Cartoon Print Tee",
          price: 499,
          description: "Favorite character prints on soft cotton.",
          category: "kids",
          images: ["/k6.jpg"],
          sizes: [{ size: "2-3Y", stock: 25 }, { size: "4-5Y", stock: 20 }]
        },
        {
          name: "Ethnic Kurta Set",
          price: 1899,
          originalPrice: 2699,
          description: "Traditional wear for festivals and weddings.",
          category: "kids",
          images: ["/k7.jpg"],
          sizes: [{ size: "4-5Y", stock: 8 }, { size: "6-7Y", stock: 8 }]
        },
        {
          name: "Sports Active Wear",
          price: 1199,
          description: "Breathable fabric for active kids.",
          category: "kids",
          images: ["/k8.jpg"],
          sizes: [{ size: "6-7Y", stock: 12 }, { size: "8-9Y", stock: 10 }]
        },
        {
          name: "Princess Tulle Dress",
          price: 2999,
          description: "Magical tulle dress for special occasions.",
          category: "kids",
          images: ["/k9.jpg"],
          sizes: [{ size: "4-5Y", stock: 5 }, { size: "6-7Y", stock: 6 }],
          featured: true
        }
      ].map(item => ({ 
        ...item, 
        seller: systemSeller._id, 
        isApproved: true 
      }));
      
      await Product.insertMany(fullCatalog);
      console.log(`✅ Database seeded with ${fullCatalog.length} products`);
    }
  } catch (err) {
    console.error("❌ Error initializing products:", err);
  }
};

// Initialize products when server starts
initializeProducts();

// ============================================
// SERVER START
// ============================================

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation: See IMPLEMENTATION_GUIDE.md`);
});
