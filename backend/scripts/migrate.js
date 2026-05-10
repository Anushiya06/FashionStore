/**
 * Database Migration Script
 * 
 * This script migrates data from the old schema to the new normalized schema.
 * 
 * IMPORTANT: Backup your database before running this script!
 * 
 * Usage: node backend/scripts/migrate.js
 */

require("dotenv").config();
const mongoose = require("mongoose");

// Old models (if they exist in server.js)
const oldUserSchema = new mongoose.Schema({}, { strict: false });
const oldProfileSchema = new mongoose.Schema({}, { strict: false });
const oldProductSchema = new mongoose.Schema({}, { strict: false });

// New models
const { User, Product, Cart, Address, Order, Wishlist } = require("../models");

const migrate = async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");

    // Get old collections
    const db = mongoose.connection.db;
    const OldUser = db.collection("users");
    const OldProfile = db.collection("profiles");
    const OldProduct = db.collection("products");

    console.log("\n=== Starting Migration ===\n");

    // Step 1: Migrate Users
    console.log("Step 1: Migrating Users...");
    const oldUsers = await OldUser.find({}).toArray();
    let userCount = 0;
    
    for (const oldUser of oldUsers) {
      // Check if user already exists with new schema
      const existingUser = await User.findOne({ email: oldUser.email });
      
      if (!existingUser) {
        await User.create({
          name: oldUser.name || "User",
          email: oldUser.email,
          password: oldUser.password,
          phone: oldUser.phone || "",
          role: "user",
          isEmailVerified: false,
          isActive: true,
          createdAt: oldUser.createdAt || new Date(),
          updatedAt: oldUser.updatedAt || new Date()
        });
        userCount++;
      }
    }
    console.log(`✓ Migrated ${userCount} users`);

    // Step 2: Migrate Products
    console.log("\nStep 2: Migrating Products...");
    const oldProducts = await OldProduct.find({}).toArray();
    let productCount = 0;
    
    for (const oldProduct of oldProducts) {
      // Check if product already exists
      const existingProduct = await Product.findOne({ 
        name: oldProduct.name,
        category: oldProduct.category 
      });
      
      if (!existingProduct) {
        // Convert sizes array to new format
        const sizes = oldProduct.sizes 
          ? oldProduct.sizes.map(size => ({
              size: typeof size === "string" ? size : size.size || "M",
              stock: typeof size === "object" ? (size.stock || 10) : 10
            }))
          : [{ size: "M", stock: 10 }];

        await Product.create({
          name: oldProduct.name,
          description: oldProduct.description || "",
          price: oldProduct.price || 0,
          originalPrice: oldProduct.originalPrice || oldProduct.price || 0,
          category: oldProduct.category || "men",
          subcategory: oldProduct.subcategory || "",
          images: oldProduct.image ? [oldProduct.image] : (oldProduct.images || []),
          sizes: sizes,
          colors: oldProduct.colors || [],
          brand: oldProduct.brand || "",
          sku: oldProduct.sku || `SKU-${Date.now()}-${productCount}`,
          trending: oldProduct.trending || false,
          featured: oldProduct.featured || false,
          isActive: oldProduct.isActive !== false,
          tags: oldProduct.tags || [],
          createdAt: oldProduct.createdAt || new Date(),
          updatedAt: oldProduct.updatedAt || new Date()
        });
        productCount++;
      }
    }
    console.log(`✓ Migrated ${productCount} products`);

    // Step 3: Migrate Profiles to Cart and Address
    console.log("\nStep 3: Migrating Profiles...");
    const oldProfiles = await OldProfile.find({}).toArray();
    let cartCount = 0;
    let addressCount = 0;
    
    for (const oldProfile of oldProfiles) {
      const user = await User.findById(oldProfile.userId);
      
      if (!user) {
        console.log(`⚠ User not found for profile: ${oldProfile.userId}`);
        continue;
      }

      // Migrate Cart
      if (oldProfile.cart && oldProfile.cart.length > 0) {
        const existingCart = await Cart.findOne({ user: user._id });
        
        if (!existingCart) {
          const cartItems = oldProfile.cart.map(item => ({
            product: item.productId || item.product,
            quantity: item.quantity || 1,
            size: item.size || "M",
            price: item.price || 0,
            addedAt: new Date()
          }));

          await Cart.create({
            user: user._id,
            items: cartItems,
            createdAt: oldProfile.createdAt || new Date(),
            updatedAt: oldProfile.updatedAt || new Date()
          });
          cartCount++;
        }
      } else {
        // Create empty cart
        const existingCart = await Cart.findOne({ user: user._id });
        if (!existingCart) {
          await Cart.create({
            user: user._id,
            items: []
          });
          cartCount++;
        }
      }

      // Migrate Address
      if (oldProfile.address) {
        const existingAddress = await Address.findOne({ user: user._id });
        
        if (!existingAddress) {
          // Try to parse address or create default
          const addressParts = oldProfile.address.split(",").map(s => s.trim());
          
          await Address.create({
            user: user._id,
            type: "home",
            isDefault: true,
            firstName: oldProfile.name ? oldProfile.name.split(" ")[0] : user.name.split(" ")[0] || "User",
            lastName: oldProfile.name ? oldProfile.name.split(" ").slice(1).join(" ") : user.name.split(" ").slice(1).join(" ") || "",
            phone: oldProfile.phone || user.phone || "",
            addressLine1: addressParts[0] || oldProfile.address,
            addressLine2: addressParts[1] || "",
            city: addressParts[addressParts.length - 2] || "City",
            state: addressParts[addressParts.length - 1] || "State",
            postalCode: "000000",
            country: "India"
          });
          addressCount++;
        }
      }

      // Create Wishlist if doesn't exist
      const existingWishlist = await Wishlist.findOne({ user: user._id });
      if (!existingWishlist) {
        await Wishlist.create({
          user: user._id,
          items: []
        });
      }
    }
    console.log(`✓ Migrated ${cartCount} carts`);
    console.log(`✓ Migrated ${addressCount} addresses`);

    console.log("\n=== Migration Complete ===");
    console.log("\nNext steps:");
    console.log("1. Update your controllers to use the new models");
    console.log("2. Test all API endpoints");
    console.log("3. Verify data integrity");
    console.log("4. Remove old Profile collection if migration is successful");

  } catch (error) {
    console.error("Migration error:", error);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log("\nDatabase connection closed");
  }
};

// Run migration
if (require.main === module) {
  migrate()
    .then(() => {
      console.log("\n✓ Migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n✗ Migration failed:", error);
      process.exit(1);
    });
}

module.exports = { migrate };


