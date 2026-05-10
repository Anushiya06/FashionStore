const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { Product } = require("../models");

const seedDatabase = async () => {
  try {
    console.log("🌱 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected");

    console.log("🧹 Clearing existing products...");
    await Product.deleteMany({});

    const fullCatalog = [
        // --- MEN ---
        {
          name: "Urban Street Jacket",
          price: 2499,
          originalPrice: 3999,
          description: "Premium quality street wear jacket with modern fit. Features multiple pockets and durable fabric.",
          category: "men",
          images: ["/m1.jpg"],
          sizes: [{ size: "M", stock: 10 }, { size: "L", stock: 15 }, { size: "XL", stock: 5 }],
          trending: true,
          featured: true
        },
        {
          name: "Classic Denim Shirt",
          price: 1299,
          originalPrice: 1999,
          description: "Timeless denim shirt perfect for casual outings. 100% cotton.",
          category: "men",
          images: ["/m2.jpg"],
          sizes: [{ size: "S", stock: 10 }, { size: "M", stock: 20 }, { size: "L", stock: 15 }],
          trending: true
        },
        {
          name: "Casual Slim Fit Chinos",
          price: 1599,
          originalPrice: 2299,
          description: "Stretchable chinos offering both comfort and style. Ideal for office or weekend wear.",
          category: "men",
          images: ["/m4.jpg"],
          sizes: [{ size: "30", stock: 8 }, { size: "32", stock: 12 }, { size: "34", stock: 10 }]
        },
        {
          name: "Summer Graphic Tee",
          price: 699,
          description: "Lightweight cotton tee with unique graphic print. Perfect for summer.",
          category: "men",
          images: ["/m5.jpg"],
          sizes: [{ size: "S", stock: 20 }, { size: "M", stock: 25 }, { size: "L", stock: 18 }],
          trending: true
        },
        {
          name: "Formal Business Suit",
          price: 7999,
          originalPrice: 12999,
          description: "Elegant two-piece suit for formal occasions. Premium Italian fabric.",
          category: "men",
          images: ["/m7.jpg"],
          sizes: [{ size: "38", stock: 3 }, { size: "40", stock: 5 }, { size: "42", stock: 2 }],
          featured: true
        },
        {
          name: "Weekend Bomber Jacket",
          price: 3299,
          originalPrice: 4599,
          description: "Stylish bomber jacket to elevate your casual look. Water-resistant outer layer.",
          category: "men",
          images: ["/m8.jpg"],
          sizes: [{ size: "M", stock: 8 }, { size: "L", stock: 10 }],
          trending: true
        },

        // --- WOMEN ---
        {
          name: "Elegant Evening Gown",
          price: 4599,
          originalPrice: 6999,
          description: "Stunning floor-length gown with intricate beadwork. Make a statement at any party.",
          category: "women",
          images: ["/w1.jpeg"],
          sizes: [{ size: "S", stock: 4 }, { size: "M", stock: 6 }, { size: "L", stock: 3 }],
          featured: true,
          trending: true
        },
        {
          name: "Floral Summer Dress",
          price: 1899,
          description: "Breezy floral dress made from sustainable viscose. Perfect for beach days.",
          category: "women",
          images: ["/w1.jpg"],
          sizes: [{ size: "XS", stock: 5 }, { size: "S", stock: 10 }, { size: "M", stock: 8 }],
          trending: true
        },
        {
          name: "Chic Office Blazer",
          price: 2999,
          originalPrice: 4499,
          description: "Tailored blazer for the modern professional woman. Versatile enough for day to night.",
          category: "women",
          images: ["/w3.jpg"],
          sizes: [{ size: "S", stock: 8 }, { size: "M", stock: 12 }, { size: "L", stock: 8 }]
        },
        {
          name: "High Waist Palazzo",
          price: 1499,
          description: "Comfortable wide-leg palazzos. Pairs perfectly with crop tops or formal shirts.",
          category: "women",
          images: ["/w3.webp"],
          sizes: [{ size: "S", stock: 10 }, { size: "M", stock: 15 }],
          trending: true
        },
        {
          name: "Boho Maxi Skirt",
          price: 1699,
          originalPrice: 2299,
          description: "Flowy maxi skirt with bohemian prints. Elastic waistband for comfort.",
          category: "women",
          images: ["/w4.jpg"],
          sizes: [{ size: "Free Size", stock: 20 }]
        },
        {
          name: "Designer Silk Saree",
          price: 8999,
          originalPrice: 15999,
          description: "Authentic silk saree with hand-woven zari border. A masterpiece of craftsmanship.",
          category: "women",
          images: ["/w8.jpg"],
          sizes: [{ size: "Free Size", stock: 5 }],
          featured: true
        },

        // --- KIDS ---
        {
          name: "Kids Denim Dungaree",
          price: 1299,
          description: "Cute and durable dungarees for playtime.",
          category: "kids",
          images: ["/k1.jpeg"],
          sizes: [{ size: "2-3Y", stock: 10 }, { size: "4-5Y", stock: 10 }]
        },
        {
          name: "Cotton Printed Frock",
          price: 899,
          originalPrice: 1299,
          description: "Soft cotton frock with vibrant prints.",
          category: "kids",
          images: ["/k2.jpeg"],
          sizes: [{ size: "3-4Y", stock: 15 }, { size: "5-6Y", stock: 12 }],
          trending: true
        },
        {
          name: "Party Wear Suit",
          price: 2499,
          description: "Complete formal set for your little gentleman.",
          category: "kids",
          images: ["/k3.jpg"],
          sizes: [{ size: "4-5Y", stock: 6 }, { size: "6-7Y", stock: 8 }],
          featured: true
        },
        {
          name: "Casual Shorts Set",
          price: 999,
          description: "Comfortable t-shirt and shorts combo for summer.",
          category: "kids",
          images: ["/k4.jpg"],
          sizes: [{ size: "3-4Y", stock: 20 }, { size: "5-6Y", stock: 18 }]
        },
        {
          name: "Winter Fleece Jacket",
          price: 1599,
          originalPrice: 2299,
          description: "Warm fleece jacket to keep them cozy.",
          category: "kids",
          images: ["/k5.jpg"],
          sizes: [{ size: "4-5Y", stock: 10 }, { size: "6-7Y", stock: 10 }],
          trending: true
        },
        {
          name: "Cartoon Print Tee",
          price: 499,
          description: "Favorite character prints on soft cotton.",
          category: "kids",
          images: ["/k6.jpg"],
          sizes: [{ size: "2-3Y", stock: 25 }, { size: "4-5Y", stock: 20 }]
        },
        {
          name: "Ethnic Kurta Set",
          price: 1899,
          originalPrice: 2699,
          description: "Traditional wear for festivals and weddings.",
          category: "kids",
          images: ["/k7.jpg"],
          sizes: [{ size: "4-5Y", stock: 8 }, { size: "6-7Y", stock: 8 }]
        },
        {
          name: "Sports Active Wear",
          price: 1199,
          description: "Breathable fabric for active kids.",
          category: "kids",
          images: ["/k8.jpg"],
          sizes: [{ size: "6-7Y", stock: 12 }, { size: "8-9Y", stock: 10 }]
        },
        {
          name: "Princess Tulle Dress",
          price: 2999,
          description: "Magical tulle dress for special occasions.",
          category: "kids",
          images: ["/k9.jpg"],
          sizes: [{ size: "4-5Y", stock: 5 }, { size: "6-7Y", stock: 6 }],
          featured: true
        }
    ];

    await Product.insertMany(fullCatalog);
    console.log(`✅ Database seeded successfully with ${fullCatalog.length} products`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seedDatabase();
