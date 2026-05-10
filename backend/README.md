# Fashion E-commerce Backend

Complete MERN Stack Application - Beginner Friendly

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Create `.env` file**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fashion-store
JWT_SECRET=your-secret-key-change-in-production
```

3. **Start the server**
```bash
npm start
# or for development with auto-reload
npm run dev
```

The server will run on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── models/           # Database models (User, Product, Cart, Order, etc.)
├── controllers/      # Route controllers (optional - can be added later)
├── middleware/       # Custom middleware (auth.js)
├── scripts/          # Utility scripts (migrate.js)
├── server.js         # Main server file with all routes
├── package.json      # Dependencies
└── .env             # Environment variables (create this)
```

## 🔌 API Endpoints

### Authentication
- `POST /api/signup` - Register new user
- `POST /api/login` - Login user

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/trending` - Get trending products
- `GET /api/products/:productId` - Get single product

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item quantity
- `DELETE /api/cart/:itemId` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:orderId` - Get single order

### Addresses
- `GET /api/addresses` - Get user's addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/:addressId` - Update address
- `DELETE /api/addresses/:addressId` - Delete address
- `PUT /api/addresses/:addressId/default` - Set default address

### Wishlist
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile

## 🔐 Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## 📊 Database Models

See `DATABASE_DESIGN.md` for detailed schema documentation.

## 🗄️ Migration

To migrate from old schema to new schema:

```bash
node backend/scripts/migrate.js
```

**Important:** Backup your database before running migration!

## 🛠️ Development

### Code Structure
- All routes are in `server.js` for simplicity
- Models are in `models/` directory
- Each model has validation, indexes, and helper methods

### Adding New Features
1. Create model in `models/` if needed
2. Add route in `server.js`
3. Update API documentation

## 📝 Notes

- All code includes comments for beginners
- Error handling is included in all routes
- Validation is handled by Mongoose schemas
- Passwords are hashed using bcrypt
- JWT tokens expire in 24 hours

## 🐛 Troubleshooting

**MongoDB Connection Error**
- Check MongoDB is running
- Verify MONGODB_URI in .env
- Check network/firewall settings

**Port Already in Use**
- Change PORT in .env
- Or kill process using port 5000

**CORS Errors**
- Check allowed origins in server.js
- Verify frontend URL matches

## 📚 Learn More

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Authentication](https://jwt.io/)


