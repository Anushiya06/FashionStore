# Quick Reference Card

## Model Imports
```javascript
const { User, Product, Cart, Address, Order, Wishlist, Review } = require("./models");
```

## Common Operations

### Cart Operations
```javascript
// Get or create cart
let cart = await Cart.findOne({ user: userId });
if (!cart) cart = await Cart.create({ user: userId, items: [] });

// Add item
await cart.addItem(productId, size, quantity, price);

// Update quantity
await cart.updateItemQuantity(itemId, quantity);

// Remove item
await cart.removeItem(itemId);

// Clear cart
await cart.clearCart();

// Get totals
const total = cart.totalPrice;
const itemCount = cart.totalItems;
```

### Order Operations
```javascript
// Create order
const order = new Order({ user, items, shippingAddress, ... });
order.calculateTotals();
await order.save();

// Update status
await order.updateStatus("shipped");

// Find user orders
const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
```

### Wishlist Operations
```javascript
// Get or create wishlist
let wishlist = await Wishlist.findOne({ user: userId });
if (!wishlist) wishlist = await Wishlist.create({ user: userId, items: [] });

// Add product
await wishlist.addItem(productId);

// Remove product
await wishlist.removeItem(productId);

// Check if exists
const exists = wishlist.hasItem(productId);
```

### Product Operations
```javascript
// Check stock
const inStock = product.isInStock(size);

// Get available sizes
const sizes = product.getAvailableSizes();

// Get discount
const discount = product.discountPercentage;
```

### Address Operations
```javascript
// Get default address
const defaultAddress = await Address.findOne({ user: userId, isDefault: true });

// Set default (auto-updates others)
address.isDefault = true;
await address.save();
```

## Query Patterns

### Products with Filters
```javascript
const products = await Product.find({
  category: "men",
  isActive: true,
  price: { $gte: minPrice, $lte: maxPrice }
})
.sort({ createdAt: -1 })
.limit(20);
```

### Text Search
```javascript
const products = await Product.find({
  $text: { $search: "search term" },
  isActive: true
})
.sort({ score: { $meta: "textScore" } });
```

### Populate Relationships
```javascript
// Cart with products
const cart = await Cart.findOne({ user: userId })
  .populate("items.product", "name images price");

// Order with products
const order = await Order.findById(orderId)
  .populate("items.product", "name images");
```

## Performance Tips

1. **Use lean() for read-only queries**
```javascript
const products = await Product.find().lean();
```

2. **Select specific fields**
```javascript
const user = await User.findById(id).select("name email");
```

3. **Use pagination**
```javascript
const skip = (page - 1) * limit;
const products = await Product.find().skip(skip).limit(limit);
```

4. **Batch operations**
```javascript
await Cart.updateMany(
  { "items.product": productId },
  { $pull: { items: { product: productId } } }
);
```

## Common Endpoints Structure

```
GET    /api/cart              - Get user cart
POST   /api/cart              - Add to cart
PUT    /api/cart/:itemId      - Update cart item
DELETE /api/cart/:itemId      - Remove from cart

GET    /api/orders            - Get user orders
POST   /api/orders            - Create order
GET    /api/orders/:orderId   - Get order details

GET    /api/addresses         - Get user addresses
POST   /api/addresses         - Create address
PUT    /api/addresses/:id     - Update address
DELETE /api/addresses/:id     - Delete address

GET    /api/wishlist          - Get wishlist
POST   /api/wishlist          - Add to wishlist
DELETE /api/wishlist/:productId - Remove from wishlist
```

## Validation Rules

- **Email**: Must be valid format, unique
- **Password**: Minimum 6 characters
- **Price**: Cannot be negative
- **Quantity**: 1-100 range
- **Rating**: 1-5 range
- **Phone**: Valid format (optional validation)

## Index Usage

Always query on indexed fields when possible:
- ✅ `User.findOne({ email })` - Uses email index
- ✅ `Product.find({ category, isActive })` - Uses compound index
- ✅ `Cart.findOne({ user })` - Uses user index
- ❌ `User.find({ name })` - No index, slower

## Error Handling Pattern

```javascript
try {
  const result = await Model.operation();
  res.json(result);
} catch (err) {
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: "Server error", details: err.message });
}
```


