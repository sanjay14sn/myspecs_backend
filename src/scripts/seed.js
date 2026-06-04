require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Product = require('../models/Product');

const PRODUCTS = [
  { name: "Classic Midnight", category: "Eyeglasses", brand: "Muse", price: 8134, salePrice: 6500, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/000407_f_3.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Includes Basic Rx Lenses. Timeless black frames for a sophisticated look.", gender: "Men", shape: "Rectangle", color: "Black", material: "Metal", size: "Medium", rating: 4.5, reviewCount: 22, isBestSeller: true },
  { name: "Amber Fade", category: "Sunglasses", brand: "Ottoto", price: 9545, salePrice: 7600, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto/ms/media/catalog_product/1/32-000224_f_3.jpg"], description: "Includes Premium Lenses. Stylish tortoise shell pattern with a modern twist.", gender: "Women", shape: "Cat Eye", color: "Tortoise", material: "Acetate", size: "Medium", rating: 4.8, reviewCount: 15, isFeatured: true },
  { name: "Modern Scholar", category: "Eyeglasses", brand: "Muse", price: 7387, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/35-000913_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Clean lines and lightweight comfort for daily wear.", gender: "Men", shape: "Square", color: "Black", material: "Metal", size: "Large", rating: 4.2, reviewCount: 8 },
  { name: "Coastal Breeze", category: "Sunglasses", brand: "Ray-Ban", price: 10707, salePrice: 8500, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-7674_f_1.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Polarized lenses for maximum clarity and eye protection.", gender: "Men", shape: "Aviator", color: "Gold", material: "Metal", size: "Large", rating: 4.7, reviewCount: 42, isFeatured: true },
  { name: "Amelia E Nettle", category: "Eyeglasses", brand: "Amelia E", price: 6500, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/10736_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Elegant tortoise design with a comfortable fit.", gender: "Women", shape: "Round", color: "Tortoise", material: "Acetate", size: "Small", rating: 4.0, reviewCount: 6 },
  { name: "Amelia E Pam Purple", category: "Eyeglasses", brand: "Amelia E", price: 7200, salePrice: 5800, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/35-001783_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Vibrant purple frames for a bold statement.", gender: "Women", shape: "Cat Eye", color: "Purple", material: "Acetate", size: "Medium", rating: 4.3, reviewCount: 11 },
  { name: "Muse Karri Shiny Black", category: "Eyeglasses", brand: "Muse", price: 8900, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto/media/catalog/product/cache/1/thumbnail/398x200/9df78eab33525d08d6e5fb8d27136e95/3/5/35-002537_f.jpg"], description: "Sleek and professional shiny black frames.", gender: "Men", shape: "Rectangle", color: "Shiny Black", material: "Metal", size: "Large", rating: 4.1, reviewCount: 9 },
  { name: "Ray-Ban 6363 Black Gold", category: "Eyeglasses", brand: "Ray-Ban", price: 12500, salePrice: 10000, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/35-002510_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Iconic Ray-Ban quality with a luxurious aesthetic.", gender: "Men", shape: "Rectangle", color: "Gold", material: "Metal", size: "Large", rating: 4.9, reviewCount: 54, isBestSeller: true },
  { name: "Oakley Meta Mbappe", category: "Sunglasses", brand: "Oakley", price: 15000, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-001893_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Sporty and high-performance sunglasses by Oakley.", gender: "Men", shape: "Wrap", color: "Black", material: "Plastic", size: "Large", rating: 4.6, reviewCount: 18 },
  { name: "Ray-Ban Meta Smart", category: "Sunglasses", brand: "Ray-Ban", price: 25000, salePrice: 19000, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-000226_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Next-gen smart sunglasses with built-in camera and audio.", gender: "Unisex", shape: "Square", color: "Black", material: "Mixed", size: "Medium", rating: 4.8, reviewCount: 37, isFeatured: true },
  { name: "Oakley Holbrook", category: "Sunglasses", brand: "Oakley", price: 13000, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-p9146_f_1.jpg/w=400,h=200,fit=fill,bg=fff"], description: "A classic design fused with modern Oakley technology.", gender: "Men", shape: "Square", color: "Brown", material: "Plastic", size: "Large", rating: 4.5, reviewCount: 29 },
  { name: "Ottoto Bellona", category: "Eyeglasses", brand: "Ottoto", price: 9900, images: ["https://images.unsplash.com/photo-1505085458920-f5a63901c05d?auto=format&fit=crop&q=80&w=600"], description: "Elegant cat-eye frames for a chic look.", gender: "Women", shape: "Cat Eye", color: "Brown", material: "Acetate", size: "Medium", rating: 4.4, reviewCount: 12 },
  { name: "Ocean Vista", category: "Sunglasses", brand: "Muse", price: 11200, salePrice: 8900, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/46-003300_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Sophisticated blue lenses for a beach-ready style.", gender: "Unisex", shape: "Round", color: "Blue", material: "Acetate", size: "Medium", rating: 4.3, reviewCount: 7 },
  { name: "Desert Mirage", category: "Sunglasses", brand: "Ottoto", price: 12500, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-001843_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Modern gold frames with a sleek desert-inspired aesthetic.", gender: "Men", shape: "Square", color: "Gold", material: "Metal", size: "Large", rating: 4.4, reviewCount: 14 },
  { name: "Urban Night", category: "Sunglasses", brand: "Ray-Ban", price: 14000, salePrice: 11500, images: ["https://optimaxweb.glassesusa.com/image/upload/f_auto,q_auto:eco/ms/media/catalog_product/1/32-001634_f.jpg/w=400,h=200,fit=fill,bg=fff"], description: "Stealthy black sunglasses for a bold urban look.", gender: "Men", shape: "Rectangle", color: "Black", material: "Mixed", size: "Large", rating: 4.6, reviewCount: 23, isBestSeller: true }
];

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI env variable is missing!");
    }
    console.log("Connecting to Database for seeding...");
    await mongoose.connect(mongoUri);
    console.log("Connected successfully. Deleting old products...");
    await Product.deleteMany({});
    console.log("Seeding products...");
    const created = await Product.create(PRODUCTS);
    console.log(`Seeded ${created.length} products successfully! 🎉`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
