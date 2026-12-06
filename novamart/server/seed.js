require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');

const categories = [
  { name: 'Electronics', description: 'Gadgets, devices and tech accessories', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=300&fit=crop' },
  { name: 'Clothing', description: 'Fashion and apparel for all occasions', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop' },
  { name: 'Accessories', description: 'Watches, bags and lifestyle accessories', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop' },
  { name: 'Home & Garden', description: 'Furniture, decor and garden essentials', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop' },
  { name: 'Sports', description: 'Equipment and gear for active lifestyles', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=300&fit=crop' },
  { name: 'Books', description: 'Books, media and educational content', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop' },
];

const productTemplates = [
  // Electronics
  { name: 'Premium Wireless Headphones', description: 'Studio-quality sound with active noise cancellation, 30-hour battery life, and ultra-comfortable ear cushions.', price: 299.99, discount: 15, stock: 42, featured: true, newArrival: true, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop'] },
  { name: 'Smart Watch Pro', description: 'Advanced fitness tracking, ECG monitoring, GPS, and 5-day battery life in a stunning aluminum case.', price: 399.99, discount: 10, stock: 28, featured: true, newArrival: false, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop'] },
  { name: 'Mechanical Keyboard', description: 'Premium tactile switches, RGB backlighting, and aluminum frame for the ultimate typing experience.', price: 149.99, discount: 0, stock: 55, featured: false, newArrival: true, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=600&fit=crop'] },
  { name: 'Portable Bluetooth Speaker', description: 'Waterproof, 360° surround sound, 24-hour playtime — your perfect adventure companion.', price: 89.99, discount: 20, stock: 67, featured: true, newArrival: false, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop'] },
  { name: 'USB-C Hub Pro', description: '12-in-1 hub with Thunderbolt 4, 4K HDMI, 100W PD charging and SD card reader.', price: 79.99, discount: 0, stock: 90, featured: false, newArrival: false, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=600&h=600&fit=crop'] },
  { name: 'Noise-Cancelling Earbuds', description: 'True wireless earbuds with adaptive ANC, 8-hour battery, and IPX5 water resistance.', price: 199.99, discount: 25, stock: 33, featured: true, newArrival: true, categoryIndex: 0, images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&h=600&fit=crop'] },
  // Clothing
  { name: 'Premium Cotton T-Shirt', description: 'Crafted from 100% organic Pima cotton, pre-shrunk with a relaxed modern fit.', price: 45.00, discount: 0, stock: 120, featured: false, newArrival: true, categoryIndex: 1, images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop'] },
  { name: 'Slim Fit Chinos', description: 'Stretch-blend fabric chinos with a tailored slim fit, perfect for the office or weekend.', price: 89.99, discount: 15, stock: 75, featured: true, newArrival: false, categoryIndex: 1, images: ['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&h=600&fit=crop'] },
  { name: 'Merino Wool Sweater', description: 'Luxuriously soft Merino wool with temperature-regulating properties. Naturally odor-resistant.', price: 125.00, discount: 0, stock: 48, featured: false, newArrival: false, categoryIndex: 1, images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=600&fit=crop'] },
  { name: 'Waterproof Jacket', description: 'Technical 3-layer shell with Gore-Tex membrane. Fully seam-taped, packable into its own pocket.', price: 249.00, discount: 10, stock: 30, featured: true, newArrival: true, categoryIndex: 1, images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=600&fit=crop'] },
  // Accessories
  { name: 'Minimalist Leather Wallet', description: 'Full-grain leather bifold wallet with RFID blocking, slim profile holds up to 8 cards.', price: 65.00, discount: 0, stock: 85, featured: false, newArrival: true, categoryIndex: 2, images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=600&fit=crop'] },
  { name: 'Aviator Sunglasses', description: 'Classic gold-frame aviators with polarized UV400 lenses and stainless steel frame.', price: 159.99, discount: 20, stock: 40, featured: true, newArrival: false, categoryIndex: 2, images: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=600&fit=crop'] },
  { name: 'Canvas Backpack', description: 'Durable waxed canvas with leather trim, 25L capacity, padded laptop compartment.', price: 115.00, discount: 0, stock: 55, featured: false, newArrival: false, categoryIndex: 2, images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop'] },
  // Home & Garden
  { name: 'Ceramic Pour-Over Set', description: 'Hand-thrown ceramic dripper, server and two mugs. Makes 2–4 cups with exceptional clarity.', price: 85.00, discount: 0, stock: 60, featured: false, newArrival: true, categoryIndex: 3, images: ['https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=600&fit=crop'] },
  { name: 'Premium Throw Blanket', description: 'Oversized 60×80" merino-blend throw. Machine washable and naturally temperature regulating.', price: 139.99, discount: 15, stock: 72, featured: true, newArrival: false, categoryIndex: 3, images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop'] },
  { name: 'Modular Bookshelf', description: 'Solid oak and black steel modular shelving. Mounts in minutes, holds 150 lbs per shelf.', price: 349.00, discount: 0, stock: 18, featured: false, newArrival: false, categoryIndex: 3, images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop'] },
  // Sports
  { name: 'Running Shoes Pro', description: 'Carbon fiber plate, responsive foam midsole, engineered mesh upper. Race-day performance.', price: 179.99, discount: 10, stock: 50, featured: true, newArrival: true, categoryIndex: 4, images: ['https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600&h=600&fit=crop'] },
  { name: 'Yoga Mat Premium', description: 'Natural rubber, 5mm thick with alignment lines. Non-slip surface, 72" × 24", carry strap.', price: 95.00, discount: 0, stock: 80, featured: false, newArrival: false, categoryIndex: 4, images: ['https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=600&h=600&fit=crop'] },
  { name: 'Adjustable Dumbbell Set', description: '5–52.5 lb per hand with quick-select dial. Replaces 15 sets, compact tray storage.', price: 399.00, discount: 5, stock: 22, featured: true, newArrival: false, categoryIndex: 4, images: ['https://images.unsplash.com/photo-1517963879433-6ad2b056d712?w=600&h=600&fit=crop'] },
  // Books
  { name: 'The Art of Design Thinking', description: 'Comprehensive guide to human-centered design with 50+ case studies from leading companies.', price: 34.99, discount: 0, stock: 100, featured: false, newArrival: true, categoryIndex: 5, images: ['https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600&h=600&fit=crop'] },
  { name: 'Modern JavaScript Mastery', description: 'From ES6 to beyond — advanced patterns, performance optimization, and real-world projects.', price: 49.99, discount: 20, stock: 65, featured: false, newArrival: false, categoryIndex: 5, images: ['https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=600&fit=crop'] },
];

const coupons = [
  { code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minOrderAmount: 0, isActive: true },
  { code: 'SUMMER40', discountType: 'percentage', discountValue: 40, minOrderAmount: 100, maxDiscount: 50, isActive: true },
  { code: 'FLAT20', discountType: 'fixed', discountValue: 20, minOrderAmount: 75, isActive: true },
  { code: 'FREESHIP', discountType: 'fixed', discountValue: 9.99, minOrderAmount: 0, isActive: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create users
    const admin = await User.create({ name: 'Admin User', email: 'admin@novamart.com', password: 'admin123', role: 'admin' });
    const customer = await User.create({ name: 'John Doe', email: 'user@novamart.com', password: 'user123', role: 'customer' });
    console.log('👤 Created users: admin@novamart.com / admin123, user@novamart.com / user123');

    // Create categories
    const createdCats = await Category.insertMany(categories);
    console.log(`📂 Created ${createdCats.length} categories`);

    // Create products
    const products = productTemplates.map((p) => ({
      ...p,
      category: createdCats[p.categoryIndex]._id,
      rating: { average: (3.5 + Math.random() * 1.5).toFixed(1), count: Math.floor(Math.random() * 80) + 5 },
    }));
    const createdProducts = await Product.insertMany(products);
    console.log(`📦 Created ${createdProducts.length} products`);

    // Create coupons
    await Coupon.insertMany(coupons);
    console.log(`🎟️  Created ${coupons.length} coupons`);

    console.log('\n✅ Seed complete! Launch the app and log in with the credentials above.\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
