# Implementation Guide

## Quick Start: Updating Your Project

This guide will help you implement the new database structure in your project.

## Step 1: Update server.js

Replace the inline schemas in `server.js` with imports from the models:

```javascript
// At the top of server.js, replace:
const User = require("./models/User");
// Add:
const { User, Product, Cart, Address, Order, Wishlist } = require("./models");

// Remove the inline Profile schema (lines 44-52)
// Remove the inline Product schema (lines 198-209)
```

## Step 2: Update Cart Endpoints

Replace the cart endpoints in `server.js`:

### Old Cart Endpoints (Remove these):
```javascript
app.get("/api/cart", authenticate, async (req, res) => {
  const profile = await Profile.findOne({ userId: req.user.id });
  res.json(profile?.cart || []);
});

app.post("/api/cart", authenticate, async (req, res) => {
  const { productId, name, price, size, quantity, image } = req.body;
  const updatedProfile = await Profile.findOneAndUpdate(
    { userId: req.user.id },
    { $push: { cart: { productId, name, price, size, quantity, image } } },
    { new: true }
  );
  res.json(updatedProfile.cart);
});

app.delete("/api/cart/:productId", authenticate, async (req, res) => {
  const { productId } = req.params;
  const updatedProfile = await Profile.findOneAndUpdate(
    { userId: req.user.id },
    { $pull: { cart: { productId } } },
    { new: true }
  );
  res.json(updatedProfile.cart);
});
```

### New Cart Endpoints (Add these):
```javascript
// Get cart
app.get("/api/cart", authenticate, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate("items.product", "name images price");
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: "Error fetching cart", details: err.message });
  }
});

// Add to cart
app.post("/api/cart", authenticate, async (req, res) => {
  try {
    const { productId, size, quantity } = req.body;
    
    // Verify product exists and get price
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    // Check stock
    if (!product.isInStock(size)) {
      return res.status(400).json({ error: "Product size out of stock" });
    }
    
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }
    
    await cart.addItem(productId, size, quantity || 1, product.price);
    await cart.populate("items.product", "name images price");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: "Error adding to cart", details: err.message });
  }
});

// Update cart item quantity
app.put("/api/cart/:itemId", authenticate, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.updateItemQuantity(itemId, quantity);
    await cart.populate("items.product", "name images price");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: "Error updating cart", details: err.message });
  }
});

// Remove from cart
app.delete("/api/cart/:itemId", authenticate, async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.removeItem(itemId);
    await cart.populate("items.product", "name images price");
    
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: "Error removing from cart", details: err.message });
  }
});

// Clear cart
app.delete("/api/cart", authenticate, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    
    await cart.clearCart();
    res.json({ message: "Cart cleared successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error clearing cart", details: err.message });
  }
});
```

## Step 3: Add Order Endpoints

Add these new endpoints for order management:

```javascript
// Create order from cart
app.post("/api/orders", authenticate, async (req, res) => {
  try {
    const { shippingAddressId, paymentMethod } = req.body;
    
    // Get cart
    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }
    
    // Get shipping address
    const address = await Address.findById(shippingAddressId);
    if (!address) {
      return res.status(404).json({ error: "Shipping address not found" });
    }
    
    // Create order items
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
    const tax = subtotal * 0.18; // 18% GST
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
      paymentMethod: paymentMethod || "cod",
      paymentStatus: paymentMethod === "cod" ? "pending" : "completed",
      subtotal,
      shipping,
      tax,
      total,
      status: "pending"
    });
    
    order.calculateTotals();
    await order.save();
    
    // Clear cart
    await cart.clearCart();
    
    // Populate order for response
    await order.populate("items.product", "name images");
    
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: "Error creating order", details: err.message });
  }
});

// Get user orders
app.get("/api/orders", authenticate, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.product", "name images");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Error fetching orders", details: err.message });
  }
});

// Get order by ID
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
    res.status(500).json({ error: "Error fetching order", details: err.message });
  }
});
```

## Step 4: Add Address Endpoints

```javascript
// Get user addresses
app.get("/api/addresses", authenticate, async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user.id }).sort({ isDefault: -1, createdAt: -1 });
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ error: "Error fetching addresses", details: err.message });
  }
});

// Create address
app.post("/api/addresses", authenticate, async (req, res) => {
  try {
    const addressData = {
      ...req.body,
      user: req.user.id
    };
    const address = await Address.create(addressData);
    res.status(201).json(address);
  } catch (err) {
    res.status(500).json({ error: "Error creating address", details: err.message });
  }
});

// Update address
app.put("/api/addresses/:addressId", authenticate, async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      { _id: req.params.addressId, user: req.user.id },
      req.body,
      { new: true }
    );
    
    if (!address) {
      return res.status(404).json({ error: "Address not found" });
    }
    
    res.json(address);
  } catch (err) {
    res.status(500).json({ error: "Error updating address", details: err.message });
  }
});

// Delete address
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
    res.status(500).json({ error: "Error deleting address", details: err.message });
  }
});

// Set default address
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
    res.status(500).json({ error: "Error setting default address", details: err.message });
  }
});
```

## Step 5: Add Wishlist Endpoints

```javascript
// Get wishlist
app.get("/api/wishlist", authenticate, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.id }).populate("items.product");
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, items: [] });
    }
    res.json(wishlist);
  } catch (err) {
    res.status(500).json({ error: "Error fetching wishlist", details: err.message });
  }
});

// Add to wishlist
app.post("/api/wishlist", authenticate, async (req, res) => {
  try {
    const { productId } = req.body;
    
    let wishlist = await Wishlist.findOne({ user: req.user.id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user.id, items: [] });
    }
    
    await wishlist.addItem(productId);
    await wishlist.populate("items.product");
    
    res.json(wishlist);
  } catch (err) {
    res.status(500).json({ error: "Error adding to wishlist", details: err.message });
  }
});

// Remove from wishlist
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
    res.status(500).json({ error: "Error removing from wishlist", details: err.message });
  }
});
```

## Step 6: Update Profile Endpoint

Replace the old profile endpoint:

```javascript
// Get profile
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
    res.status(500).json({ error: "Error fetching profile", details: err.message });
  }
});

// Update profile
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
    res.status(500).json({ error: "Error updating profile", details: err.message });
  }
});
```

## Step 7: Update Product Endpoints

```javascript
// Get all products with filters
app.get("/api/products", async (req, res) => {
  try {
    const { category, trending, featured, minPrice, maxPrice, search, page = 1, limit = 20 } = req.query;
    
    const query = { isActive: true };
    
    if (category) query.category = category;
    if (trending === "true") query.trending = true;
    if (featured === "true") query.featured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const skip = (page - 1) * limit;
    
    const products = await Product.find(query)
      .sort(search ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));
    
    const total = await Product.countDocuments(query);
    
    res.json({
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    res.status(500).json({ error: "Error fetching products", details: err.message });
  }
});

// Get single product
app.get("/api/products/:productId", async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Error fetching product", details: err.message });
  }
});
```

## Step 8: Run Migration

1. **Backup your database first!**
2. Run the migration script:
```bash
node backend/scripts/migrate.js
```

## Step 9: Update Frontend

Update your frontend API calls to match the new endpoints. Key changes:

- Cart items now have `_id` instead of `productId` for removal
- Cart response includes populated product data
- Orders endpoint structure changed
- New address management endpoints

## Testing Checklist

- [ ] User signup/login works
- [ ] Cart add/remove/update works
- [ ] Order creation works
- [ ] Order listing works
- [ ] Address management works
- [ ] Wishlist add/remove works
- [ ] Product listing with filters works
- [ ] Profile update works

## Performance Tips

1. Use `lean()` for read-only queries:
```javascript
const products = await Product.find().lean();
```

2. Use `select()` to limit fields:
```javascript
const user = await User.findById(id).select("name email");
```

3. Use pagination for large lists
4. Consider adding Redis caching for frequently accessed data


