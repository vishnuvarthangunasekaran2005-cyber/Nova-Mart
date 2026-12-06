# NovaMart — Full-Stack MERN E-Commerce Platform

A beautiful, production-ready e-commerce application built with React, Node.js, Express, and MongoDB. Features premium UI/UX, complete shopping workflows, admin dashboard, and secure authentication.

![Tech Stack](https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20Tailwind-blue) ![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%20%7C%20MongoDB-green)

---

## ✨ Features

### Customer Features
- 🛍️ **Product Browsing** — Search, filter, sort, and paginate products
- 🛒 **Shopping Cart** — Add, update, remove items with real-time calculations
- 💳 **Checkout** — Multi-step checkout with address, payment, and order review
- ❤️ **Wishlist** — Save products for later
- 🎟️ **Coupons** — Apply discount codes at checkout
- 📦 **Order Tracking** — View order history and delivery status
- ⭐ **Reviews & Ratings** — Rate and review purchased products
- 👤 **Account Management** — Profile, addresses, password change

### Admin Features
- 📊 **Dashboard** — Revenue charts, stats, recent orders, low stock alerts
- 📦 **Product Management** — CRUD operations, image uploads, inventory tracking
- 🏷️ **Category Management** — Create and manage product categories
- 🛒 **Order Management** — View all orders, update status, track deliveries
- 👥 **User Management** — View customers, change roles, deactivate accounts
- 🎟️ **Coupon Management** — Create percentage/fixed discounts with rules
- 📈 **Inventory** — Stock alerts, bulk stock updates

### Technical Highlights
- 🔐 **JWT Authentication** — Secure token-based auth with bcrypt password hashing
- 🛡️ **Role-Based Authorization** — Customer and Admin roles with protected routes
- 💾 **MongoDB Atlas** — Cloud database with Mongoose ODM
- ☁️ **Cloudinary Integration** — Image uploads (optional, falls back to placeholders)
- 🎨 **Premium UI/UX** — Tailwind CSS with custom design system
- 📱 **Fully Responsive** — Mobile-first design across all pages
- ⚡ **Optimized Performance** — Code splitting, lazy loading, efficient queries
- 🔄 **Real-time Updates** — Context API for cart, wishlist, auth state

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd novamart
   ```

2. **Install dependencies:**
   ```bash
   # Install both client and server dependencies
   npm run install:all
   ```

3. **Configure environment variables:**

   **Server (`server/.env`):**
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/novamart
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000

   # Optional: Cloudinary for image uploads
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```

   **Client (`client/.env`):**
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Seed the database:**
   ```bash
   npm run seed
   ```

5. **Run the application:**

   Open two terminals:

   **Terminal 1 — Backend:**
   ```bash
   npm run dev:server
   ```

   **Terminal 2 — Frontend:**
   ```bash
   npm run dev:client
   ```

6. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api/health

---

## 👤 Demo Credentials

After running the seed script:

**Admin Account:**
- Email: `admin@novamart.com`
- Password: `admin123`

**Customer Account:**
- Email: `user@novamart.com`
- Password: `user123`

---

## 📁 Project Structure

```
novamart/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth, Cart, Wishlist context
│   │   ├── layouts/        # Layout wrappers
│   │   ├── pages/          # Route pages (customer + admin)
│   │   ├── services/       # API service layer
│   │   ├── utils/          # Helpers and formatters
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── server/                 # Node.js backend
│   ├── config/             # DB and Cloudinary config
│   ├── controllers/        # Business logic
│   ├── middleware/         # Auth, error handling
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── utils/              # JWT and helpers
│   ├── server.js           # Express app entry
│   ├── seed.js             # Database seeding script
│   └── package.json
└── README.md
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18** — Component-based UI library
- **Vite** — Fast build tool and dev server
- **React Router DOM** — Client-side routing
- **Tailwind CSS** — Utility-first CSS framework
- **Axios** — HTTP client
- **Context API** — Global state management
- **Lucide React** — Modern icon library
- **Framer Motion** — Animations
- **Recharts** — Charts for admin dashboard

### Backend
- **Node.js** — JavaScript runtime
- **Express.js** — Web framework
- **MongoDB Atlas** — Cloud NoSQL database
- **Mongoose** — MongoDB ODM
- **JWT** — Token-based authentication
- **bcrypt** — Password hashing
- **Cloudinary** — Image storage (optional)
- **Multer** — File upload handling
- **Morgan** — HTTP request logging
- **CORS** — Cross-origin resource sharing

---

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login user
- `GET /api/auth/me` — Get current user (protected)
- `PUT /api/auth/profile` — Update profile (protected)
- `PUT /api/auth/password` — Change password (protected)

### Products & Categories
- `GET /api/products` — Get products (supports search, filter, pagination)
- `GET /api/products/featured` — Get featured products
- `GET /api/products/:id` — Get single product
- `GET /api/products/:id/related` — Get related products
- `GET /api/categories` — Get all categories

### Cart & Wishlist
- `GET /api/cart` — Get user's cart (protected)
- `POST /api/cart` — Add to cart (protected)
- `PUT /api/cart/:itemId` — Update cart item (protected)
- `DELETE /api/cart/:itemId` — Remove from cart (protected)
- `GET /api/wishlist` — Get wishlist (protected)
- `POST /api/wishlist` — Add to wishlist (protected)
- `DELETE /api/wishlist/:productId` — Remove from wishlist (protected)

### Orders
- `POST /api/orders` — Place order (protected)
- `GET /api/orders` — Get user's orders (protected)
- `GET /api/orders/:id` — Get single order (protected)
- `PUT /api/orders/:id/cancel` — Cancel order (protected)

### Reviews
- `GET /api/reviews/:productId` — Get product reviews
- `POST /api/reviews/:productId` — Submit review (protected)

### Admin
- `GET /api/admin/stats` — Dashboard statistics (admin)
- `POST /api/admin/products` — Create product (admin)
- `PUT /api/admin/products/:id` — Update product (admin)
- `DELETE /api/admin/products/:id` — Delete product (admin)
- `POST /api/admin/products/upload` — Upload image (admin)
- `GET /api/admin/inventory` — Get inventory (admin)
- `PUT /api/admin/products/:id/stock` — Update stock (admin)
- `GET /api/admin/orders` — Get all orders (admin)
- `PUT /api/admin/orders/:id/status` — Update order status (admin)
- `GET /api/admin/users` — Get all users (admin)
- `PUT /api/admin/users/:id/role` — Update user role (admin)
- `GET /api/admin/coupons` — Get all coupons (admin)
- `POST /api/admin/coupons` — Create coupon (admin)

---

## 🔒 Security Features

- **JWT Authentication** — Secure token-based auth stored in localStorage
- **Password Hashing** — bcrypt with salt rounds for password security
- **Role-Based Access Control** — Admin-only routes protected on backend
- **Input Validation** — Server-side validation of all inputs
- **Price Verification** — All prices calculated server-side, never trusted from client
- **Stock Management** — Server validates stock before order placement
- **CORS Protection** — Configured for specific origin
- **Error Handling** — Centralized error handler with appropriate status codes

---

## 🧪 Testing the Application

### Complete Workflow Test

1. **Guest User:**
   - Browse products without logging in
   - Search and filter products
   - View product details

2. **Customer Registration & Shopping:**
   - Register a new account
   - Add products to cart
   - Apply coupon code (try `WELCOME10`)
   - Complete checkout with shipping address
   - View order in order history
   - Add products to wishlist
   - Submit product review

3. **Admin Operations:**
   - Login as admin
   - View dashboard with statistics
   - Create new product with images
   - Update product stock
   - Manage categories
   - View and update order status
   - Create discount coupons
   - Manage users

---

## 🎨 Design System

### Colors
- **Navy:** `#0F172A` — Primary dark
- **Brand Blue:** `#2563EB` — Primary actions
- **Surface:** `#F8FAFC` — Page background
- **Border:** `#E2E8F0` — Subtle borders
- **Muted:** `#64748B` — Secondary text

### Typography
- **Font Family:** Inter (Google Fonts)
- **Weights:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Components
- Consistent spacing and shadows
- Smooth transitions and hover states
- Mobile-first responsive design
- Accessible color contrast ratios

---

## 📦 Database Schema

### Models
- **User** — name, email, password (hashed), role (customer/admin)
- **Product** — name, description, price, discount, stock, images, category, rating
- **Category** — name, description, image
- **Cart** — user, items (product, quantity)
- **Order** — user, items, shippingAddress, payment, status, totals
- **Review** — user, product, rating, comment
- **Wishlist** — user, items (products)
- **Coupon** — code, type, value, rules, usage tracking

---

## 🚧 Known Limitations

- Payment processing is in demo mode (no real payment gateway integration)
- Email notifications are not implemented (forgot password returns success without sending)
- Image uploads require Cloudinary configuration (falls back to placeholders)
- No image optimization on client upload

---

## 🔮 Future Enhancements

- [ ] Real payment gateway integration (Stripe, PayPal)
- [ ] Email notifications (order confirmation, shipping updates)
- [ ] Advanced search with Elasticsearch
- [ ] Product variants (size, color)
- [ ] Guest checkout
- [ ] Social authentication (Google, Facebook)
- [ ] Live chat support
- [ ] Product recommendations (ML-based)
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)

---

## 📄 License

This project is for educational and portfolio purposes.

---

## 👨‍💻 Author

Built with ❤️ as a comprehensive full-stack MERN e-commerce demonstration.

---

## 🙏 Acknowledgments

- Design inspiration: Apple Store, Shopify, Stripe
- Icons: Lucide React
- Images: Unsplash
- Fonts: Google Fonts (Inter)
