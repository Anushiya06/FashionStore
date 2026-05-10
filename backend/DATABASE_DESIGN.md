# Database Design Documentation

## Overview
This document describes the redesigned database structure for the Fashion E-commerce application, following system design best practices for performance, scalability, and maintainability.

## Design Principles

1. **Normalization**: Data is normalized to reduce redundancy and improve data integrity
2. **Indexing**: Strategic indexes for fast queries
3. **Scalability**: Structure supports horizontal scaling
4. **Performance**: Optimized for common query patterns
5. **User Experience**: Fast response times for user-facing operations

## Database Schema

### 1. User Model
**Purpose**: Stores user authentication and basic profile information

**Fields**:
- `name` (String, required): User's full name
- `email` (String, required, unique): User's email address
- `password` (String, required): Hashed password
- `phone` (String, optional): Phone number
- `role` (String, enum): User role (user/admin)
- `isEmailVerified` (Boolean): Email verification status
- `isActive` (Boolean): Account status
- `lastLogin` (Date): Last login timestamp
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `email` (unique)
- `createdAt` (descending)
- `isActive`

**Relationships**:
- One-to-One: Cart, Wishlist
- One-to-Many: Orders, Addresses, Reviews

---

### 2. Product Model
**Purpose**: Stores product catalog information

**Fields**:
- `name` (String, required): Product name
- `description` (String): Product description
- `price` (Number, required): Current price
- `originalPrice` (Number): Original price (for discounts)
- `category` (String, enum): men/women/kids
- `subcategory` (String): Product subcategory
- `images` (Array): Product images URLs
- `sizes` (Array): Available sizes with stock
- `colors` (Array): Available colors
- `brand` (String): Product brand
- `sku` (String, unique): Stock keeping unit
- `trending` (Boolean): Trending flag
- `featured` (Boolean): Featured flag
- `rating` (Object): Average rating and count
- `isActive` (Boolean): Product availability
- `tags` (Array): Searchable tags
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `category + isActive` (compound)
- `trending + isActive` (compound)
- `featured + isActive` (compound)
- `rating.average` (descending)
- `price` (ascending)
- `createdAt` (descending)
- `name + description + tags` (text search)
- `sku` (unique)

**Virtuals**:
- `discountPercentage`: Calculated discount percentage

**Methods**:
- `isInStock(size)`: Check stock availability
- `getAvailableSizes()`: Get available sizes

**Relationships**:
- One-to-Many: CartItems, OrderItems, Reviews

---

### 3. Cart Model
**Purpose**: Stores user shopping cart

**Fields**:
- `user` (ObjectId, ref: User, unique): Cart owner
- `items` (Array): Cart items
  - `product` (ObjectId, ref: Product)
  - `quantity` (Number)
  - `size` (String)
  - `price` (Number): Price at time of adding
  - `addedAt` (Date)
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `user` (unique)
- `items.product`
- `updatedAt` (descending)

**Virtuals**:
- `totalItems`: Total quantity of items
- `totalPrice`: Total cart value

**Methods**:
- `addItem(productId, size, quantity, price)`: Add item to cart
- `removeItem(itemId)`: Remove item from cart
- `updateItemQuantity(itemId, quantity)`: Update quantity
- `clearCart()`: Clear all items

**Relationships**:
- Many-to-One: User
- Many-to-One: Product (through items)

---

### 4. Address Model
**Purpose**: Stores user shipping addresses

**Fields**:
- `user` (ObjectId, ref: User): Address owner
- `type` (String, enum): home/work/other
- `isDefault` (Boolean): Default address flag
- `firstName`, `lastName` (String, required)
- `phone` (String, required)
- `addressLine1`, `addressLine2` (String)
- `city`, `state`, `postalCode`, `country` (String, required)
- `landmark` (String, optional)
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `user`
- `user + isDefault` (compound)
- `user + type` (compound)

**Pre-save Hook**:
- Ensures only one default address per user

**Relationships**:
- Many-to-One: User

---

### 5. Order Model
**Purpose**: Stores order information

**Fields**:
- `orderNumber` (String, unique): Unique order identifier
- `user` (ObjectId, ref: User): Order owner
- `items` (Array): Order items (snapshot at time of order)
  - `product` (ObjectId, ref: Product)
  - `name`, `image` (String): Snapshot data
  - `size`, `quantity`, `price`, `total` (Number)
- `shippingAddress` (Object): Address snapshot
- `paymentMethod` (String, enum): card/upi/cod/wallet
- `paymentStatus` (String, enum): pending/completed/failed/refunded
- `paymentId` (String): Payment gateway transaction ID
- `subtotal`, `shipping`, `discount`, `tax`, `total` (Number)
- `status` (String, enum): Order status
- `trackingNumber` (String): Shipping tracking
- `estimatedDelivery`, `deliveredAt`, `cancelledAt` (Date)
- `cancellationReason`, `notes` (String)
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `orderNumber` (unique)
- `user + createdAt` (compound, descending)
- `status + createdAt` (compound, descending)
- `paymentStatus`
- `trackingNumber`
- `createdAt` (descending)

**Pre-save Hook**:
- Generates unique order number

**Methods**:
- `calculateTotals()`: Calculate order totals
- `updateStatus(newStatus, reason)`: Update order status

**Relationships**:
- Many-to-One: User
- Many-to-One: Product (through items)

---

### 6. Wishlist Model
**Purpose**: Stores user wishlist

**Fields**:
- `user` (ObjectId, ref: User, unique): Wishlist owner
- `items` (Array): Wishlist items
  - `product` (ObjectId, ref: Product)
  - `addedAt` (Date)
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `user` (unique)
- `items.product`
- `updatedAt` (descending)

**Methods**:
- `addItem(productId)`: Add product to wishlist
- `removeItem(productId)`: Remove product from wishlist
- `hasItem(productId)`: Check if product exists
- `clearWishlist()`: Clear all items

**Relationships**:
- Many-to-One: User
- Many-to-One: Product (through items)

---

### 7. Review Model
**Purpose**: Stores product reviews and ratings

**Fields**:
- `user` (ObjectId, ref: User): Review author
- `product` (ObjectId, ref: Product): Reviewed product
- `order` (ObjectId, ref: Order): Associated order (optional)
- `rating` (Number, 1-5): Rating value
- `title`, `comment` (String): Review content
- `images` (Array): Review images
- `isVerifiedPurchase` (Boolean): Verified purchase flag
- `helpful` (Object): Helpful votes
- `isApproved` (Boolean): Admin approval status
- `createdAt`, `updatedAt` (Date): Timestamps

**Indexes**:
- `product + createdAt` (compound, descending)
- `user + product` (unique compound)
- `rating` (descending)
- `isApproved`

**Post-save Hook**:
- Updates product rating average and count

**Relationships**:
- Many-to-One: User, Product, Order

---

## Performance Optimizations

### 1. Indexing Strategy
- **Query-based indexes**: Indexes created based on common query patterns
- **Compound indexes**: For multi-field queries (category + isActive)
- **Text indexes**: For product search functionality
- **Unique indexes**: For data integrity (email, orderNumber)

### 2. Query Optimization
- Use `select()` to limit fields returned
- Use `populate()` efficiently with `select` to limit populated fields
- Use `lean()` for read-only operations
- Pagination for large result sets

### 3. Caching Strategy (Recommended)
- Cache frequently accessed products
- Cache user cart in Redis
- Cache trending/featured products
- Cache product ratings

### 4. Data Denormalization
- Order items store product snapshot (name, image, price) for historical accuracy
- Shipping address stored in order for historical accuracy

---

## Migration Guide

### Step 1: Backup Current Data
```bash
mongodump --uri="your_mongodb_uri" --out=backup
```

### Step 2: Update Models
Replace old models with new normalized models in `backend/models/`

### Step 3: Run Migration Script
Create and run a migration script to:
1. Migrate User data (add new fields with defaults)
2. Create Product documents from existing data
3. Migrate Cart data from Profile to Cart model
4. Create Address documents from Profile data
5. Create Wishlist documents (if any data exists)

### Step 4: Update Controllers
Update all controllers to use new models:
- Use Cart model instead of Profile.cart
- Use Order model for order creation
- Use Address model for address management
- Use Wishlist model for wishlist operations

### Step 5: Test
- Test all API endpoints
- Verify data integrity
- Check performance improvements

---

## API Endpoint Changes Required

### Cart Endpoints
- `GET /api/cart` - Use Cart model
- `POST /api/cart` - Use Cart.addItem() method
- `PUT /api/cart/:itemId` - Use Cart.updateItemQuantity()
- `DELETE /api/cart/:itemId` - Use Cart.removeItem()

### Order Endpoints
- `POST /api/orders` - Create Order from Cart
- `GET /api/orders` - Get user orders
- `GET /api/orders/:orderId` - Get order details
- `PUT /api/orders/:orderId/status` - Update order status

### Address Endpoints
- `GET /api/addresses` - Get user addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/:addressId` - Update address
- `DELETE /api/addresses/:addressId` - Delete address
- `PUT /api/addresses/:addressId/default` - Set default address

### Wishlist Endpoints
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist

### Review Endpoints
- `GET /api/products/:productId/reviews` - Get product reviews
- `POST /api/products/:productId/reviews` - Create review
- `PUT /api/reviews/:reviewId` - Update review
- `DELETE /api/reviews/:reviewId` - Delete review

---

## Benefits of New Design

1. **Performance**: Faster queries with proper indexing
2. **Scalability**: Structure supports growth
3. **Maintainability**: Clear separation of concerns
4. **Data Integrity**: Proper relationships and validation
5. **User Experience**: Faster response times
6. **Flexibility**: Easy to add new features
7. **Analytics**: Better data structure for reporting

---

## Next Steps

1. Implement migration script
2. Update all controllers
3. Update frontend API calls
4. Add caching layer (Redis)
5. Implement pagination
6. Add search functionality
7. Set up monitoring and analytics


