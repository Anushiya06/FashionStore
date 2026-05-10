# Fashion E-commerce - Complete MERN Stack Application

A complete, beginner-friendly MERN (MongoDB, Express, React, Node.js) stack e-commerce application for a fashion store.

## ✨ Features

- 🔐 **User Authentication** - Secure signup/login with JWT
- 🛍️ **Product Catalog** - Browse products by category (Men, Women, Kids)
- 🛒 **Shopping Cart** - Add, update, and remove items
- ❤️ **Wishlist** - Save favorite products
- 📦 **Order Management** - Complete order history and tracking
- 📍 **Address Management** - Multiple shipping addresses
- 💳 **Payment Integration** - Multiple payment methods
- 📱 **Responsive Design** - Works on all devices
- ⚡ **Performance Optimized** - Fast queries with proper indexing

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd fashion
```

2. **Backend Setup**
```bash
cd backend
npm install
# Create .env file (see PROJECT_SETUP.md)
npm start
```

3. **Frontend Setup** (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

4. **Access the app**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 📁 Project Structure

```
fashion/
├── backend/                 # Node.js/Express Backend
│   ├── models/             # Database models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Address.js
│   │   ├── Wishlist.js
│   │   └── Review.js
│   ├── scripts/            # Utility scripts
│   │   └── migrate.js      # Database migration
│   ├── server.js           # Main server file
│   ├── DATABASE_DESIGN.md  # Database documentation
│   └── README.md           # Backend README
│
└── frontend/               # React Frontend
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   ├── hooks/          # Custom hooks
    │   ├── context/        # React context
    │   └── styles/         # CSS files
    └── README.md           # Frontend README
```

## 🗄️ Database Schema

The application uses a normalized database structure with:

- **User** - User accounts and authentication
- **Product** - Product catalog with stock management
- **Cart** - Shopping cart with items
- **Order** - Order history and tracking
- **Address** - Shipping addresses
- **Wishlist** - User wishlists
- **Review** - Product reviews and ratings

See `backend/DATABASE_DESIGN.md` for detailed schema documentation.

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
- `PUT /api/cart/:itemId` - Update cart item
- `DELETE /api/cart/:itemId` - Remove item
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:orderId` - Get single order

### Addresses
- `GET /api/addresses` - Get addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/:addressId` - Update address
- `DELETE /api/addresses/:addressId` - Delete address

### Wishlist
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist

See `backend/QUICK_REFERENCE.md` for quick API reference.

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Axios** - HTTP client
- **Vite** - Build tool
- **CSS3** - Styling

## 📚 Documentation

- **[PROJECT_SETUP.md](./PROJECT_SETUP.md)** - Complete setup guide
- **[backend/DATABASE_DESIGN.md](./backend/DATABASE_DESIGN.md)** - Database schema documentation
- **[backend/IMPLEMENTATION_GUIDE.md](./backend/IMPLEMENTATION_GUIDE.md)** - Implementation guide
- **[backend/QUICK_REFERENCE.md](./backend/QUICK_REFERENCE.md)** - Quick API reference
- **[backend/README.md](./backend/README.md)** - Backend documentation
- **[frontend/README.md](./frontend/README.md)** - Frontend documentation

## 🎯 Key Features Explained

### 1. User Authentication
- Secure password hashing with bcrypt
- JWT token-based authentication
- Protected routes with middleware

### 2. Product Management
- Category-based browsing
- Size and stock management
- Product search functionality
- Trending and featured products

### 3. Shopping Cart
- Real-time cart updates
- Quantity management
- Price calculations
- Persistent cart across sessions

### 4. Order Processing
- Complete order workflow
- Order status tracking
- Order history
- Address management

### 5. Wishlist
- Save favorite products
- Quick add to cart from wishlist
- Persistent wishlist

## 🎨 Code Quality

- ✅ **Beginner-Friendly** - Extensive comments and clear structure
- ✅ **Error Handling** - Comprehensive error handling throughout
- ✅ **Validation** - Input validation on both frontend and backend
- ✅ **Security** - Password hashing, JWT authentication, CORS protection
- ✅ **Performance** - Database indexing, optimized queries
- ✅ **Scalability** - Normalized database structure

## 🚦 Getting Started Guide

1. **Read PROJECT_SETUP.md** for detailed setup instructions
2. **Set up MongoDB** (local or Atlas)
3. **Configure environment variables** in backend/.env
4. **Install dependencies** for both backend and frontend
5. **Start servers** and access the application
6. **Explore the code** - all files include helpful comments

## 🐛 Troubleshooting

Common issues and solutions are documented in:
- `PROJECT_SETUP.md` - Setup issues
- `backend/README.md` - Backend issues
- `frontend/README.md` - Frontend issues

## 📝 Development Notes

- All code includes detailed comments for learning
- Follow existing patterns when adding new features
- Use the API service (`frontend/src/services/api.js`) for all API calls
- Models include validation and helper methods
- Error messages are user-friendly

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)

## 📄 License

This project is open source and available for learning purposes.

## 🤝 Contributing

This is a learning project. Feel free to:
- Fork and modify
- Add new features
- Improve documentation
- Fix bugs

## ⚠️ Important Notes

- Change `JWT_SECRET` in production
- Use environment variables for sensitive data
- Implement proper error logging in production
- Add rate limiting for API endpoints
- Set up proper CORS for production domains
- Use HTTPS in production

## 🎉 You're Ready!

Your complete MERN stack e-commerce application is ready to use. Follow the setup guide and start building!

**Happy Coding!** 🚀

---

**Created with ❤️ for beginners learning MERN stack**


