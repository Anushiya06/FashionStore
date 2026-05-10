# Fashion E-commerce Frontend

Complete MERN Stack Application - Beginner Friendly

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies**
```bash
npm install
```

2. **Start development server**
```bash
npm run dev
```

The app will run on `http://localhost:5173`

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/     # Reusable components
│   │   ├── ProductCard.jsx
│   │   ├── ProductList.jsx
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── pages/          # Page components
│   │   ├── Home.jsx
│   │   ├── Cart.jsx
│   │   ├── Orders.jsx
│   │   ├── Wishlist.jsx
│   │   ├── Payment.jsx
│   │   ├── Men.jsx
│   │   ├── Women.jsx
│   │   └── Kids.jsx
│   ├── services/       # API services
│   │   └── api.js
│   ├── hooks/          # Custom hooks
│   │   └── useAuth.js
│   ├── context/         # React context
│   │   └── AuthContext.jsx
│   ├── styles/         # CSS files
│   └── App.jsx         # Main app component
└── public/             # Static assets
```

## 🎨 Features

- ✅ User Authentication (Login/Signup)
- ✅ Product Browsing (Men, Women, Kids)
- ✅ Shopping Cart
- ✅ Wishlist
- ✅ Order Management
- ✅ Address Management
- ✅ Payment/Checkout
- ✅ Responsive Design

## 🔌 API Integration

All API calls are handled through `src/services/api.js`. The API service:
- Automatically adds auth tokens to requests
- Handles errors globally
- Provides easy-to-use functions for all endpoints

## 🎯 Key Components

### ProductCard
Displays product with image, price, size selection, and add to cart/wishlist buttons.

### Cart
Shows cart items with quantity controls and order summary.

### Orders
Displays order history with status tracking.

### Payment
Checkout page with address selection and payment method.

## 🛠️ Development

### Adding New Features
1. Create component in `components/` or `pages/`
2. Add API function in `services/api.js` if needed
3. Add route in `App.jsx`
4. Style in `styles/` directory

### State Management
- Auth state: `AuthContext` (global)
- Component state: React hooks (`useState`, `useEffect`)
- API calls: Custom hooks or direct API calls

## 📝 Notes

- All components include comments for beginners
- Error handling is included in all API calls
- Responsive design for mobile and desktop
- Loading states for better UX

## 🐛 Troubleshooting

**API Connection Errors**
- Check backend server is running on port 5000
- Verify CORS settings in backend
- Check network tab in browser dev tools

**Build Errors**
- Clear node_modules and reinstall
- Check Node.js version (v14+)
- Verify all dependencies are installed

## 📚 Learn More

- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Vite Documentation](https://vitejs.dev/)
