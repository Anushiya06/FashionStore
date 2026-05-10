# Complete MERN Stack Project Setup Guide

## 🎯 Overview

This is a complete, beginner-friendly MERN (MongoDB, Express, React, Node.js) stack e-commerce application for a fashion store.

## 📋 Prerequisites

Before starting, make sure you have:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free)
- **Code Editor** - VS Code recommended
- **Git** (optional) - For version control

## 🚀 Quick Start

### Step 1: Clone/Download Project

If using Git:
```bash
git clone <your-repo-url>
cd fashion
```

Or download and extract the project folder.

### Step 2: Backend Setup

1. **Navigate to backend folder**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Create `.env` file**
Create a file named `.env` in the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fashion-store
JWT_SECRET=your-super-secret-key-change-this-in-production
```

**For MongoDB Atlas (Cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fashion-store
```

4. **Start backend server**
```bash
npm start
# or for development with auto-reload
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5000
```

### Step 3: Frontend Setup

1. **Open a new terminal and navigate to frontend folder**
```bash
cd frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start frontend development server**
```bash
npm start
# or
npm run dev
```

You should see:
```
VITE v4.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

### Step 4: Access the Application

Open your browser and go to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 📁 Project Structure

```
fashion/
├── backend/              # Node.js/Express backend
│   ├── models/          # Database models
│   ├── scripts/         # Utility scripts
│   ├── server.js        # Main server file
│   ├── package.json     # Backend dependencies
│   └── .env            # Environment variables (create this)
│
└── frontend/            # React frontend
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── services/    # API services
    │   └── styles/      # CSS files
    ├── public/          # Static assets
    └── package.json     # Frontend dependencies
```

## 🔧 Configuration

### Backend Configuration

**`.env` file:**
- `PORT`: Backend server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens (use a strong random string)

### Frontend Configuration

**API Base URL** is set in `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = "http://localhost:5000";
```

Change this if your backend runs on a different port or domain.

## 🗄️ Database Setup

### Option 1: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/fashion-store`

### Option 2: MongoDB Atlas (Cloud - Recommended for beginners)

1. Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier)
3. Get connection string
4. Replace `<password>` with your database password
5. Add your IP address to whitelist (or use 0.0.0.0/0 for development)

## 🧪 Testing the Setup

### 1. Test Backend

Open browser or use Postman:
```
GET http://localhost:5000/api/products
```

Should return products array (may be empty initially).

### 2. Test Frontend

1. Open http://localhost:5173
2. You should see the homepage
3. Try signing up a new account
4. Browse products

## 📚 Key Features

- ✅ User Authentication (Signup/Login)
- ✅ Product Catalog (Men, Women, Kids)
- ✅ Shopping Cart
- ✅ Wishlist
- ✅ Order Management
- ✅ Address Management
- ✅ Payment/Checkout Flow

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Error

**Solution:**
- Check MongoDB is running (if local)
- Verify MONGODB_URI in `.env` file
- Check network/firewall settings
- For Atlas: Verify IP whitelist and credentials

### Issue: Port Already in Use

**Solution:**
- Change PORT in backend `.env`
- Or kill process using port 5000:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -ti:5000 | xargs kill
  ```

### Issue: CORS Errors

**Solution:**
- Check `allowedOrigins` in `backend/server.js`
- Verify frontend URL matches (default: http://localhost:5173)
- Ensure backend CORS middleware is enabled

### Issue: Module Not Found

**Solution:**
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📖 Next Steps

1. **Read the Documentation**
   - `backend/DATABASE_DESIGN.md` - Database structure
   - `backend/IMPLEMENTATION_GUIDE.md` - Implementation details
   - `backend/QUICK_REFERENCE.md` - Quick API reference

2. **Explore the Code**
   - Start with `backend/server.js` for API routes
   - Check `frontend/src/pages/Home.jsx` for frontend structure
   - Review `frontend/src/services/api.js` for API integration

3. **Customize**
   - Add your own products
   - Modify styling in `frontend/src/styles/`
   - Add new features following existing patterns

## 🎓 Learning Resources

- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [React Documentation](https://react.dev/)
- [MongoDB Tutorial](https://www.mongodb.com/docs/manual/tutorial/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)

## 💡 Tips for Beginners

1. **Read the Comments**: All code includes detailed comments
2. **Start Small**: Understand one feature at a time
3. **Use Console**: Check browser console and terminal for errors
4. **Test Incrementally**: Test each feature as you build it
5. **Ask Questions**: Don't hesitate to search for solutions

## 🆘 Getting Help

1. Check error messages in terminal/browser console
2. Review documentation files
3. Search for similar issues online
4. Check MongoDB/Express/React documentation

## ✅ Checklist

- [ ] Node.js installed
- [ ] MongoDB installed/running or Atlas account created
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] `.env` file created with correct values
- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 5173
- [ ] Can access homepage
- [ ] Can create account
- [ ] Can view products

## 🎉 You're All Set!

Your MERN stack application is ready. Start exploring the code and building features!

Happy Coding! 🚀

