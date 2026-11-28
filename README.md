# Artisana Home — Handcrafted Home Decor

A production-ready e-commerce platform and administrative suite for handcrafted home decor, celebrating Indian artisans with a warm heritage visual identity. Built with Next.js, TypeScript, Tailwind CSS, Prisma ORM, SQLite/PostgreSQL, NextAuth, and Razorpay.

---

## 🌟 Features

### 🛍️ Storefront & Customer Experience
- **Database Driven**: All products, categories, collections, and reviews are backed by a database via Prisma ORM (defaults to SQLite, switchable to PostgreSQL via `DATABASE_URL`).
- **Dynamic Catalog**: Full filtering by Category, Collection, Price Range, and Sorting (Newest, Price Low-High, Price High-Low).
- **Search Overlay**: Real-time debounced product search modal with instant navigation.
- **Product Detail**: Multi-image zoom gallery, size & color selectors, stock awareness, and related recommendations.
- **Cart & Wishlist**: Context-managed cart with sliding drawer; hybrid guest-local wishlist syncing automatically with database upon account login.
- **Bespoke Customizer**: Dedicated inquiry form for custom commissions with reference image uploads.
- **Contact & Newsletter**: Contact messaging and newsletter subscriptions with instant database capture.

### 💳 Checkout & User Accounts
- **NextAuth Authentication**: Email & password authentication with `bcryptjs` hashing. Protected account overview and order history tracking (`/account/orders`).
- **Secure Server-side Price Calculations**: All totals, discounts, and item rates are computed directly on the server to prevent tampering.
- **Coupons Engine**: Support for percentage-based and flat-rate discount codes with minimum order limits and maximum deduction caps.
- **Payment Options**:
  - **Razorpay Checkout (TEST Mode)**: Secure client popup integration with cryptographic HMAC SHA-256 signature verification and webhook handlers.
  - **Cash on Delivery (COD)**: Doorstep cash settlement.
- **Transactional Notifications**: Automated order confirmations and tracking updates dispatched via Nodemailer.

### 🛡️ Admin Suite (`/admin`)
- **Role-Based Access Control (RBAC)**: Protected `/admin` routes restricted strictly to `ADMIN` accounts.
- **Analytics Dashboard**: Total revenue, order count, monthly sales, low-stock warnings, and recent transaction feeds.
- **Catalogue Management**: Add, modify, and delete products, categories, and collections with image links and stock control.
- **Order Processing**: Live order status toggling (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`) with courier tracking number assignment and automated customer notification emails.
- **Bespoke Requests & Customer Messages**: Review and manage custom craft inquiries and studio contact queries.
- **Promotions & Newsletter**: Issue and toggle discount coupons; export audience email subscriber lists to CSV.

---

## 🚀 Step-by-Step Setup Guide

### 1. Prerequisites
- **Node.js**: v18.18 or higher (v20+ recommended)
- **npm** or **pnpm**

### 2. Installation
Clone the repository and install dependencies:
```bash
cd D:\my-decor-website
npm install
```

### 3. Environment Configuration
Create a `.env` file in the project root (you can copy `.env.example`):
```env
# Database (SQLite for local dev, switchable to PostgreSQL by updating URL and provider in schema.prisma)
DATABASE_URL="file:./dev.db"

# NextAuth Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-generated-nextauth-secret-here"

# Initial Admin Credentials (used during npm run seed)
ADMIN_EMAIL="admin@artisanahome.com"
ADMIN_PASSWORD="AdminPassword@123"

# Razorpay Test Mode Credentials
RAZORPAY_KEY_ID="rzp_test_1DP5mmOlF5G5ag"
RAZORPAY_KEY_SECRET="s8e9r8v9e7r4s3e2c1r0e9t8"
RAZORPAY_WEBHOOK_SECRET="rzp_webhook_secret_artisana"

# Nodemailer / SMTP Email Credentials
SMTP_HOST="smtp.ethereal.email"
SMTP_PORT="587"
SMTP_USER="orders@artisanahome.com"
SMTP_PASS="secret_smtp_password"
SMTP_FROM="Artisana Home <orders@artisanahome.com>"
```

### 4. Database Migration & Seeding
Generate the Prisma Client, push the schema to SQLite, and seed initial records (categories, collections, all 30 handcrafted products with images, coupons, reviews, and the default administrator):
```bash
npx prisma db push
npm run seed
```

### 5. Running the Application
Start the local development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Default Credentials

- **Admin Account**:
  - **Email**: `admin@artisanahome.com`
  - **Password**: `AdminPassword@123`
  - **Admin Panel URL**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **Test Coupons**:
  - `WELCOME10`: 10% off on orders above ₹1,500 (Max discount ₹1,000)
  - `FESTIVE500`: Flat ₹500 off on orders above ₹2,999

---

## 🚢 Switching from SQLite to PostgreSQL

To deploy to production using PostgreSQL (e.g., Supabase, Neon, AWS RDS):
1. In `prisma/schema.prisma`, update the datasource:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Update `DATABASE_URL` in your production environment variables to your PostgreSQL connection string:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
   ```
3. Run migrations and seed:
   ```bash
   npx prisma migrate deploy
   npm run seed
   ```

---

## 🧪 Testing Checklist
- [x] **Storefront**: Browse Home, New Arrivals, and Categories/Collections with price and sorting filters.
- [x] **Search**: Tap search icon, type query (e.g. "plate", "vase") and view real-time results.
- [x] **Cart & Wishlist**: Add items with different sizes/colors, inspect slide-out drawer, toggle wishlist hearts.
- [x] **Authentication**: Sign up a new customer account, sign in, verify wishlist synchronization.
- [x] **Checkout**: Apply coupon `WELCOME10`, test both Cash on Delivery and Razorpay Test Mode checkout popup.
- [x] **Customer Orders**: Check `/account/orders` to view order status and line items.
- [x] **Admin Panel**: Sign in as `admin@artisanahome.com`, navigate to `/admin`, view analytics, manage products, toggle order statuses, and create custom coupons.
