const { User, Product, Order } = require("../models");

/**
 * Get Admin Dashboard Stats
 */
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalSellers = await User.countDocuments({ role: "seller" });
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    
    // Calculate total revenue across all orders
    const orders = await Order.find({ status: "delivered" });
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

    res.json({
      totalUsers,
      totalSellers,
      totalProducts,
      totalOrders,
      totalRevenue
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Error fetching admin stats" });
  }
};

/**
 * Get All Users (including sellers)
 */
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Error fetching users" });
  }
};

/**
 * Update User Status (Approve/Block)
 */
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(userId, { isActive }, { new: true });
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ message: `User ${isActive ? "activated" : "blocked"} successfully`, user });
  } catch (err) {
    res.status(500).json({ error: "Error updating user status" });
  }
};

/**
 * Get All Products (including pending)
 */
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name email")
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Error fetching products" });
  }
};

/**
 * Approve Product
 */
exports.approveProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findByIdAndUpdate(productId, { isApproved: true }, { new: true });
    
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.json({ message: "Product approved successfully", product });
  } catch (err) {
    res.status(500).json({ error: "Error approving product" });
  }
};

/**
 * Delete Product (Admin)
 */
exports.deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findByIdAndDelete(productId);
    
    if (!product) return res.status(404).json({ error: "Product not found" });

    res.json({ message: "Product removed by admin" });
  } catch (err) {
    res.status(500).json({ error: "Error deleting product" });
  }
};

/**
 * Get All Orders
 */
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Error fetching orders" });
  }
};

/**
 * Update Order Status (Admin Global)
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!order) return res.status(404).json({ error: "Order not found" });

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Error updating order status" });
  }
};
