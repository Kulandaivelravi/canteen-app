# 🍽️ Pre-Canteen Order Management System

A full-stack web application for managing pre-orders at a school/college canteen. Students can browse the menu, add items to cart, pay online (simulated), and track orders in real-time. Admins get a rich dashboard with analytics, order management, and sales reporting.

---

## 🗂 Folder Structure

```
canteen-app/
├── backend/                    # Node.js + Express API
│   ├── models/
│   │   ├── User.js             # User model (student/admin roles)
│   │   ├── MenuItem.js         # Menu item model
│   │   └── Order.js            # Order model with items, status, payment
│   ├── routes/
│   │   ├── auth.js             # POST /register, /login, GET /me
│   │   ├── menu.js             # CRUD for menu items
│   │   ├── orders.js           # Student order routes
│   │   └── admin.js            # Admin-only routes + analytics
│   ├── middleware/
│   │   └── auth.js             # JWT protect, adminOnly, studentOnly
│   ├── server.js               # Express app entry point
│   ├── seed.js                 # Database seeder
│   ├── .env.example            # Environment variables template
│   └── package.json
│
├── frontend/                   # React.js SPA
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── Login.js        # Login page with demo buttons
│   │   │   │   └── Register.js     # Student registration
│   │   │   ├── student/
│   │   │   │   ├── StudentLayout.js  # Sidebar + outlet + cart overlay
│   │   │   │   ├── Menu.js           # Browse menu, add to cart
│   │   │   │   ├── Cart.js           # Slide-in cart + payment flow
│   │   │   │   └── OrderHistory.js   # Live order tracking
│   │   │   └── admin/
│   │   │       ├── AdminLayout.js    # Admin sidebar + outlet
│   │   │       ├── Dashboard.js      # Analytics + charts
│   │   │       ├── ManageMenu.js     # CRUD menu items
│   │   │       ├── ManageOrders.js   # Real-time order management
│   │   │       └── SalesHistory.js   # Date/item-wise sales reports
│   │   ├── context/
│   │   │   ├── AuthContext.js    # JWT auth state
│   │   │   └── CartContext.js    # Shopping cart state
│   │   ├── utils/
│   │   │   └── api.js            # Axios instance with interceptors
│   │   ├── App.js                # Router + protected routes
│   │   ├── index.js
│   │   └── index.css             # Global design system (dark theme)
│   └── package.json
│
└── README.md
```

---

## ⚡ Prerequisites

- **Node.js** v16+ ([nodejs.org](https://nodejs.org))
- **MongoDB** v5+ running locally OR a MongoDB Atlas URI
- **npm** v8+

---

## 🚀 Setup & Run

### 1. Clone / Extract the project

```bash
cd canteen-app
```

### 2. Setup the Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set your MONGO_URI if not using localhost
npm install
```

#### Start MongoDB (if running locally)
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

#### Seed the database with demo data

```bash
npm run seed
```

This creates:
- **Admin**: `admin@canteen.com` / `admin123`
- **Students**: `arjun@student.com`, `priya@student.com`, `rohan@student.com` (all password: `student123`)
- **19 menu items** across 5 categories
- **3 sample orders**

#### Start the backend server

```bash
npm run dev       # Development (with nodemon, auto-restart)
# OR
npm start         # Production
```

Backend runs at: `http://localhost:5000`

---

### 3. Setup the Frontend

```bash
cd ../frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔑 Demo Credentials

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@canteen.com      | admin123     |
| Student | arjun@student.com      | student123   |
| Student | priya@student.com      | student123   |

> The **Login page** has quick demo buttons to auto-fill credentials.

---

## 📡 API Reference

### Auth Routes (`/api/auth`)
| Method | Endpoint           | Access | Description            |
|--------|--------------------|--------|------------------------|
| POST   | `/register`        | Public | Register new student   |
| POST   | `/login`           | Public | Login (any role)       |
| GET    | `/me`              | Auth   | Get current user       |

### Menu Routes (`/api/menu`)
| Method | Endpoint      | Access  | Description                 |
|--------|---------------|---------|-----------------------------|
| GET    | `/`           | Public  | Get all menu items          |
| GET    | `/:id`        | Public  | Get single item             |
| POST   | `/`           | Admin   | Create menu item            |
| PUT    | `/:id`        | Admin   | Update menu item            |
| DELETE | `/:id`        | Admin   | Delete menu item            |

### Order Routes (`/api/orders`)
| Method | Endpoint      | Access  | Description                 |
|--------|---------------|---------|-----------------------------|
| POST   | `/`           | Student | Place new order             |
| GET    | `/my`         | Student | Get own order history       |
| GET    | `/:orderId`   | Auth    | Get single order by orderId |

### Admin Routes (`/api/admin`)
| Method | Endpoint                   | Access | Description              |
|--------|----------------------------|--------|--------------------------|
| GET    | `/orders`                  | Admin  | All orders (filterable)  |
| PUT    | `/orders/:id/status`       | Admin  | Update order status      |
| GET    | `/dashboard`               | Admin  | Analytics & stats        |
| GET    | `/sales/history`           | Admin  | Date/item-wise sales     |

---

## 🗄️ Database Models

### User
```
name, email, password (hashed), role (student/admin), studentId, createdAt
```

### MenuItem
```
name, description, price, category, isAvailable, preparationTime,
image, totalSold, createdAt
```

### Order
```
orderId (ORD-XXXXXXXX), student (ref), items[], totalAmount,
status (Pending/Preparing/Ready/Completed/Cancelled),
paymentStatus (Paid/Pending/Failed), paymentMethod, paymentTransactionId,
notes, estimatedReadyTime, createdAt, updatedAt
```

---

## ✨ Features

### Student Portal
- 🔐 Register / Login with JWT
- 🍜 Browse menu by category with search
- 🛒 Slide-in cart with quantity controls
- 💳 Simulated payment (UPI / Card / Net Banking / Wallet)
- 📋 Order history with real-time status tracking
- 🔔 Visual notification when order is "Ready"
- 📊 Progress bar showing order journey

### Admin Panel
- 📊 Dashboard with live stats (today's revenue, orders, pending)
- 📈 Bar charts for 7-day revenue and orders
- 🥧 Pie chart for order status distribution
- 🔥 Top selling items with popularity bars
- 🧾 Real-time order management with status flow
  - Pending → Preparing → Ready → Completed
- 🍜 Full menu CRUD (add/edit/delete + toggle availability)
- 📅 Sales history with date range filter
- 📊 Date-wise and item-wise revenue tables

---

## 🛠️ Tech Stack

| Layer      | Technology           |
|------------|----------------------|
| Frontend   | React 18, React Router v6 |
| State      | Context API (Auth + Cart) |
| Charts     | Recharts             |
| Styling    | Pure CSS (custom design system) |
| HTTP       | Axios                |
| Toasts     | react-hot-toast      |
| Backend    | Node.js + Express    |
| Database   | MongoDB + Mongoose   |
| Auth       | JWT + bcryptjs       |
| IDs        | UUID v4              |

---

## 🔧 Environment Variables

```env
# backend/.env
PORT=5000
MONGO_URI=mongodb://localhost:27017/canteen_db
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

---

## 🎨 Design System

The frontend uses a custom dark theme with CSS variables:
- **Background**: `#0a0a0f` (deep dark)
- **Accent**: `#ff6b35` (warm orange)
- **Typography**: Syne (headings) + DM Sans (body)
- **Fully responsive** with mobile-first layout

---

## 🔄 Real-Time Updates

The frontend polls for updates automatically:
- **Order History** (student): refreshes every 15 seconds
- **Manage Orders** (admin): refreshes every 20 seconds
- **Dashboard** (admin): refreshes every 30 seconds

For production, replace polling with **Socket.IO** for true real-time updates.
