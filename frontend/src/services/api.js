/**
 * API Service - Frontend API Client
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * This file contains all API functions to communicate with the backend
 * Uses axios for HTTP requests with automatic token injection
 */

import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor - automatically adds auth token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handles common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTHENTICATION APIs
// ============================================

/**
 * Sign up a new user
 * @param {Object} userData - { name, email, password, phone, role? }
 * @returns {Promise} User data
 */
export const signup = async (userData) => {
  try {
    const response = await api.post("/api/signup", userData);
    return response.data;
  } catch (error) {
    console.error("Signup failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Login user
 * @param {Object} userData - { email, password, role? }
 * @returns {Promise} { token, user }
 */
export const login = async (userData) => {
  try {
    const response = await api.post("/api/login", userData);
    return response.data;
  } catch (error) {
    console.error("Login failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get user profile
 * @returns {Promise} User profile data
 */
export const getProfile = async () => {
  try {
    const response = await api.get("/api/profile");
    return response.data;
  } catch (error) {
    console.error("Get profile failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update user profile
 * @param {Object} userData - { name, phone }
 * @returns {Promise} Updated user data
 */
export const updateProfile = async (userData) => {
  try {
    const response = await api.put("/api/profile", userData);
    return response.data;
  } catch (error) {
    console.error("Update profile failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// PRODUCT APIs
// ============================================

/**
 * Get all products with optional filters
 * @param {Object} filters - { category, trending, featured, search, page, limit }
 * @returns {Promise} { products, pagination }
 */
export const getProducts = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        params.append(key, filters[key]);
      }
    });
    
    const response = await api.get(`/api/products?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Get products failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get trending products
 * @returns {Promise} Array of trending products
 */
export const getTrendingProducts = async () => {
  try {
    const response = await api.get("/api/products/trending");
    return response.data;
  } catch (error) {
    console.error("Get trending products failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get single product by ID
 * @param {String} productId - Product ID
 * @returns {Promise} Product data
 */
export const getProduct = async (productId) => {
  try {
    const response = await api.get(`/api/products/${productId}`);
    return response.data;
  } catch (error) {
    console.error("Get product failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get reviews for a product
 * @param {String} productId - Product ID
 * @returns {Promise} Array of reviews
 */
export const getReviews = async (productId) => {
  try {
    const response = await api.get(`/api/products/${productId}/reviews`);
    return response.data;
  } catch (error) {
    console.error("Get reviews failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Add a review for a product
 * @param {String} productId - Product ID
 * @param {Object} reviewData - { rating, qualityRating, valueRating, comment, title }
 * @returns {Promise} Created review data
 */
export const addReview = async (productId, reviewData) => {
  try {
    const response = await api.post(`/api/products/${productId}/reviews`, reviewData);
    return response.data;
  } catch (error) {
    console.error("Add review failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// CART APIs
// ============================================

/**
 * Get user's cart
 * @returns {Promise} Cart data with populated products
 */
export const getCart = async () => {
  try {
    const response = await api.get("/api/cart");
    return response.data;
  } catch (error) {
    console.error("Get cart failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Add item to cart
 * @param {Object} itemData - { productId, size, quantity }
 * @returns {Promise} Updated cart data
 */
export const addToCart = async (itemData) => {
  try {
    const response = await api.post("/api/cart", itemData);
    return response.data;
  } catch (error) {
    console.error("Add to cart failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update cart item quantity
 * @param {String} itemId - Cart item ID
 * @param {Number} quantity - New quantity
 * @returns {Promise} Updated cart data
 */
export const updateCartItem = async (itemId, quantity) => {
  try {
    const response = await api.put(`/api/cart/${itemId}`, { quantity });
    return response.data;
  } catch (error) {
    console.error("Update cart item failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Remove item from cart
 * @param {String} itemId - Cart item ID
 * @returns {Promise} Updated cart data
 */
export const removeFromCart = async (itemId) => {
  try {
    const response = await api.delete(`/api/cart/${itemId}`);
    return response.data;
  } catch (error) {
    console.error("Remove from cart failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Clear entire cart
 * @returns {Promise} Success message
 */
export const clearCart = async () => {
  try {
    const response = await api.delete("/api/cart");
    return response.data;
  } catch (error) {
    console.error("Clear cart failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// ORDER APIs
// ============================================

/**
 * Create order from cart
 * @param {Object} orderData - { shippingAddressId, paymentMethod }
 * @returns {Promise} Created order data
 */
export const createOrder = async (orderData) => {
  try {
    const response = await api.post("/api/orders", orderData);
    return response.data;
  } catch (error) {
    console.error("Create order failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get user's orders
 * @returns {Promise} Array of orders
 */
export const getOrders = async () => {
  try {
    const response = await api.get("/api/orders");
    return response.data;
  } catch (error) {
    console.error("Get orders failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get single order by ID
 * @param {String} orderId - Order ID
 * @returns {Promise} Order data
 */
export const getOrder = async (orderId) => {
  try {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error("Get order failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// ADDRESS APIs
// ============================================

/**
 * Get user's addresses
 * @returns {Promise} Array of addresses
 */
export const getAddresses = async () => {
  try {
    const response = await api.get("/api/addresses");
    return response.data;
  } catch (error) {
    console.error("Get addresses failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Create new address
 * @param {Object} addressData - Address details
 * @returns {Promise} Created address data
 */
export const createAddress = async (addressData) => {
  try {
    const response = await api.post("/api/addresses", addressData);
    return response.data;
  } catch (error) {
    console.error("Create address failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update address
 * @param {String} addressId - Address ID
 * @param {Object} addressData - Updated address details
 * @returns {Promise} Updated address data
 */
export const updateAddress = async (addressId, addressData) => {
  try {
    const response = await api.put(`/api/addresses/${addressId}`, addressData);
    return response.data;
  } catch (error) {
    console.error("Update address failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Delete address
 * @param {String} addressId - Address ID
 * @returns {Promise} Success message
 */
export const deleteAddress = async (addressId) => {
  try {
    const response = await api.delete(`/api/addresses/${addressId}`);
    return response.data;
  } catch (error) {
    console.error("Delete address failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Set address as default
 * @param {String} addressId - Address ID
 * @returns {Promise} Updated address data
 */
export const setDefaultAddress = async (addressId) => {
  try {
    const response = await api.put(`/api/addresses/${addressId}/default`);
    return response.data;
  } catch (error) {
    console.error("Set default address failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// WISHLIST APIs
// ============================================

/**
 * Get user's wishlist
 * @returns {Promise} Wishlist data with populated products
 */
export const getWishlist = async () => {
  try {
    const response = await api.get("/api/wishlist");
    return response.data;
  } catch (error) {
    console.error("Get wishlist failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Add product to wishlist
 * @param {String} productId - Product ID
 * @returns {Promise} Updated wishlist data
 */
export const addToWishlist = async (productId) => {
  try {
    const response = await api.post("/api/wishlist", { productId });
    return response.data;
  } catch (error) {
    console.error("Add to wishlist failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Remove product from wishlist
 * @param {String} productId - Product ID
 * @returns {Promise} Updated wishlist data
 */
export const removeFromWishlist = async (productId) => {
  try {
    const response = await api.delete(`/api/wishlist/${productId}`);
    return response.data;
  } catch (error) {
    console.error("Remove from wishlist failed:", error.response?.data || error.message);
    throw error;
  }
};

// ============================================
// SELLER APIs
// ============================================

/**
 * Get seller dashboard stats
 * @returns {Promise} { totalProducts, totalOrders, totalEarnings }
 */
export const getSellerStats = async () => {
  try {
    const response = await api.get("/api/seller/stats");
    return response.data;
  } catch (error) {
    console.error("Get seller stats failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get all products for the current seller
 * @returns {Promise} Array of products
 */
export const getSellerProducts = async () => {
  try {
    const response = await api.get("/api/seller/products");
    return response.data;
  } catch (error) {
    console.error("Get seller products failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Add a new product (Seller)
 * @param {Object} productData - Product details
 * @returns {Promise} Created product data
 */
export const addSellerProduct = async (productData) => {
  try {
    const response = await api.post("/api/seller/products", productData);
    return response.data;
  } catch (error) {
    console.error("Add seller product failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update an existing product (Seller)
 * @param {String} productId - Product ID
 * @param {Object} productData - Updated product details
 * @returns {Promise} Updated product data
 */
export const updateSellerProduct = async (productId, productData) => {
  try {
    const response = await api.put(`/api/seller/products/${productId}`, productData);
    return response.data;
  } catch (error) {
    console.error("Update seller product failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get orders belonging to the current seller
 * @returns {Promise} Array of orders
 */
export const getSellerOrders = async () => {
  try {
    const response = await api.get("/api/seller/orders");
    return response.data;
  } catch (error) {
    console.error("Get seller orders failed:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update order status (Seller)
 * @param {String} orderId - Order ID
 * @param {String} status - New status (packed, shipped, delivered)
 * @returns {Promise} Updated order data
 */
export const updateSellerOrderStatus = async (orderId, status) => {
  try {
    const response = await api.put(`/api/seller/orders/${orderId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error("Update order status failed:", error.response?.data || error.message);
    throw error;
  }
};

// Export default api instance for custom requests
export default api;
// ============================================
// ADMIN API FUNCTIONS
// ============================================

export const getAdminStats = async () => {
    try {
        const response = await api.get("/api/admin/stats");
        return response.data;
    } catch (error) {
        console.error("Get admin stats failed:", error.response?.data || error.message);
        throw error;
    }
};

export const getAllUsers = async () => {
    try {
        const response = await api.get("/api/admin/users");
        return response.data;
    } catch (error) {
        console.error("Get users failed:", error.response?.data || error.message);
        throw error;
    }
};

export const updateUserStatus = async (userId, isActive) => {
    try {
        const response = await api.put(`/api/admin/users/${userId}/status`, { isActive });
        return response.data;
    } catch (error) {
        console.error("Update user status failed:", error.response?.data || error.message);
        throw error;
    }
};

export const getAllProductsAdmin = async () => {
    try {
        const response = await api.get("/api/admin/products");
        return response.data;
    } catch (error) {
        console.error("Get products admin failed:", error.response?.data || error.message);
        throw error;
    }
};

export const approveProduct = async (productId) => {
    try {
        const response = await api.put(`/api/admin/products/${productId}/approve`);
        return response.data;
    } catch (error) {
        console.error("Approve product failed:", error.response?.data || error.message);
        throw error;
    }
};

export const deleteProductAdmin = async (productId) => {
    try {
        const response = await api.delete(`/api/admin/products/${productId}`);
        return response.data;
    } catch (error) {
        console.error("Delete product admin failed:", error.response?.data || error.message);
        throw error;
    }
};

export const getAllOrdersAdmin = async () => {
    try {
        const response = await api.get("/api/admin/orders");
        return response.data;
    } catch (error) {
        console.error("Get orders admin failed:", error.response?.data || error.message);
        throw error;
    }
};

export const updateOrderStatusAdmin = async (orderId, status) => {
    try {
        const response = await api.put(`/api/admin/orders/${orderId}/status`, { status });
        return response.data;
    } catch (error) {
        console.error("Update order status admin failed:", error.response?.data || error.message);
        throw error;
    }
};
