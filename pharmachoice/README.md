# 💊 PharmaChoice — Pharmacy Management System

A full-stack, MNC-grade pharmacy management system with **Role-Based Access Control (RBAC)**, featuring:
- 🛡️ **Admin Dashboard** — Inventory, Categories, Drug Management, Order Tracking
- 🛒 **Customer Portal** — Browse, Search, Cart, Checkout, Order Tracking

---

## 🏗️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python 3.10+, FastAPI, SQLAlchemy   |
| Database  | SQLite (production: swap to PostgreSQL) |
| Auth      | JWT Tokens (python-jose), bcrypt    |
| Frontend  | React 18, React Router v6, Axios    |
| UI        | Custom CSS, Google Fonts            |

---

## 📁 Project Structure

```
pharmachoice/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # SQLAlchemy engine + session
│   ├── models.py            # DB models: User, Category, Drug, Order, OrderItem
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── auth.py              # JWT utils, password hashing, dependencies
│   ├── seed.py              # Initial data seeder (admin + sample drugs)
│   ├── requirements.txt     # Python dependencies
│   └── routes/
│       ├── auth.py          # POST /api/auth/login, /register
│       ├── categories.py    # CRUD /api/categories
│       ├── drugs.py         # CRUD /api/drugs + low-stock
│       ├── orders.py        # POST /api/orders, GET /my-orders, PATCH status
│       └── users.py         # GET /api/users/me, /users
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js           # Router, Protected Routes
        ├── App.css          # Global styles & design tokens
        ├── index.js
        ├── api/
        │   └── client.js    # Axios instance with JWT interceptor
        ├── context/
        │   ├── AuthContext.js   # Auth state, login/logout
        │   └── CartContext.js   # Cart state, add/remove/qty
        ├── components/
        │   └── Navbar.js    # Persistent navigation bar
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── admin/
            │   ├── Dashboard.js  # Stats + Low Stock Alert + Recent Orders
            │   ├── Categories.js # CRUD categories
            │   ├── Drugs.js      # CRUD drugs with pricing preview
            │   └── Orders.js     # View + update order status
            └── customer/
                ├── Shop.js       # Grid view + search/filter
                ├── Cart.js       # Cart with qty controls + checkout
                └── MyOrders.js   # Order history with progress tracker
```

---

## 🚀 Step-by-Step Setup Guide

### Prerequisites

Make sure these are installed on your machine:
- **Python 3.10+** → https://python.org/downloads
- **Node.js 18+** → https://nodejs.org
- **pip** (comes with Python)
- A terminal (PowerShell / Command Prompt / bash)

---

### STEP 1 — Clone / Unzip the Project

```bash
# If you have git:
git clone <repo-url>
cd pharmachoice

# OR simply unzip the downloaded file and navigate into it:
cd pharmachoice
```

---

### STEP 2 — Set Up the Backend

```bash
# 2a. Enter the backend directory
cd backend

# 2b. Create a virtual environment
python -m venv venv

# 2c. Activate the virtual environment
# On Windows (PowerShell):
venv\Scripts\Activate.ps1
# On Windows (Command Prompt):
venv\Scripts\activate.bat
# On macOS/Linux:
source venv/bin/activate

# 2d. Install Python dependencies
pip install -r requirements.txt

# 2e. Seed the database with sample data
python seed.py
```

Expected output:
```
✅ Admin created: admin@pharmachoice.com / Admin@1234
✅ Category: Cold & Flu
✅ Category: Fever
...
✅ Drug: Dolo 650
✅ Drug: Calpol 500mg
...
🎉 Seeding complete!
Admin login: admin@pharmachoice.com / Admin@1234
```

> This creates `pharmachoice.db` (SQLite file) with admin user + 8 categories + 21 drugs.

---

### STEP 3 — Start the Backend Server

```bash
# Make sure you are inside backend/ and venv is active
uvicorn main:app --reload --port 8000
```

✅ Backend running at: **http://localhost:8000**
📄 API Docs (Swagger): **http://localhost:8000/docs**
📄 ReDoc: **http://localhost:8000/redoc**

---

### STEP 4 — Set Up the Frontend

Open a **new terminal window/tab**, then:

```bash
# 4a. Navigate to frontend
cd pharmachoice/frontend

# 4b. Install Node.js dependencies
npm install

# 4c. Start the React development server
npm start
```

> React will automatically open **http://localhost:3000** in your browser.

---

### STEP 5 — Login & Test

#### Admin Login:
- **URL:** http://localhost:3000/login
- **Email:** `admin@pharmachoice.com`
- **Password:** `Admin@1234`

#### Customer Registration:
- **URL:** http://localhost:3000/register
- Fill in name, email, phone (10 digits), PIN code (6 digits), address, password

---

## 🔑 Feature Walkthrough

### 🛡️ Admin Module

| Feature              | Path                | Description                                     |
|----------------------|---------------------|-------------------------------------------------|
| Dashboard            | `/admin`            | Stats, Low Stock Alerts, Recent Orders          |
| Category Management  | `/admin/categories` | Add/Edit/Delete categories (duplicate blocked)  |
| Drug Management      | `/admin/drugs`      | Add/Edit/Delete drugs with auto price calc      |
| Order Management     | `/admin/orders`     | View all orders, update status (dropdown)       |

**Low Stock Alert** highlights any drug with `stock < 10` in red/yellow on the dashboard, with a direct Restock button.

**Pricing Formula:** `Final Price = Original Price × (1 - Discount% / 100)`

### 🛒 Customer Module

| Feature         | Path          | Description                                      |
|-----------------|---------------|--------------------------------------------------|
| Shop            | `/shop`       | Grid of medicines, search by name, filter by category |
| Cart            | `/cart`       | Qty controls, subtotal, grand total, checkout    |
| My Orders       | `/my-orders`  | Order history with live progress tracker         |

**Stock deduction** is atomic — when you confirm an order, the API creates the order AND decrements stock in a single transaction.

---

## 📡 API Endpoints Reference

### Authentication
```
POST /api/auth/register    Register new customer
POST /api/auth/login       Login (returns JWT)
POST /api/auth/admin/create Create admin (setup only)
```

### Categories (Admin only for write)
```
GET    /api/categories/         List all
POST   /api/categories/         Create (admin)
PUT    /api/categories/{id}     Update (admin)
DELETE /api/categories/{id}     Delete (admin)
```

### Drugs
```
GET    /api/drugs/              List all (with filter: ?name=&category_id=)
GET    /api/drugs/low-stock     Stock < 10 (admin only)
GET    /api/drugs/{id}          Get single drug
POST   /api/drugs/              Create (admin)
PUT    /api/drugs/{id}          Update (admin)
DELETE /api/drugs/{id}          Delete (admin)
```

### Orders
```
POST   /api/orders/             Place order (customer)
GET    /api/orders/my-orders    Customer's own orders
GET    /api/orders/             All orders (admin)
PATCH  /api/orders/{id}/status  Update status (admin)
```

### Users
```
GET    /api/users/me            Current user profile
GET    /api/users/              All customers (admin)
```

---

## 🗄️ Database Schema

```
users
  id, name, email (unique), phone, pin_code, address,
  hashed_password, role (admin|customer), is_active, created_at

categories
  id, name (unique), description, created_at

drugs
  id, name (unique), category_id → categories.id,
  original_price, discount_percent, discounted_price,
  stock, description, manufacturer, created_at

orders
  id, user_id → users.id, status (Pending|Shipped|Delivered),
  total_amount, shipping_address, created_at, updated_at

order_items
  id, order_id → orders.id, drug_id → drugs.id,
  quantity, unit_price, subtotal
```

---

## ✅ Validation Rules

| Rule                                | Where Enforced    |
|-------------------------------------|-------------------|
| PIN code must be exactly 6 digits   | Backend (Pydantic) + Frontend |
| Phone must be 10 digits             | Backend + Frontend |
| Discount between 0–100%             | Backend (Pydantic) |
| Price must be positive              | Backend (Pydantic) |
| No duplicate categories             | Backend + DB unique constraint |
| No duplicate drug names             | Backend + DB unique constraint |
| Cannot order more than stock        | Backend (transactional check) |
| Status can only progress forward    | Backend (transition validation) |

---

## 🔧 Configuration

### Change Database (SQLite → PostgreSQL)
Edit `backend/database.py`:
```python
# Replace SQLite URL with:
SQLALCHEMY_DATABASE_URL = "postgresql://user:password@localhost/pharmachoice"
# Remove: connect_args={"check_same_thread": False}
# Install: pip install psycopg2-binary
```

### Change JWT Secret
Edit `backend/auth.py`:
```python
SECRET_KEY = "your-strong-secret-key-here"
```

### Change API URL
Edit `frontend/src/api/client.js`:
```javascript
baseURL: 'http://your-server:8000/api'
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `ModuleNotFoundError` | Make sure venv is activated and `pip install -r requirements.txt` was run |
| `CORS error` in browser | Backend must be on port 8000, frontend on 3000 |
| `401 Unauthorized` | Login again — token may have expired |
| `sqlite3.OperationalError` | Delete `pharmachoice.db` and re-run `python seed.py` |
| Port 3000 in use | `set PORT=3001 && npm start` (Windows) or `PORT=3001 npm start` (Mac) |
| Port 8000 in use | `uvicorn main:app --reload --port 8001` and update `client.js` |

---

## 🏭 Production Build

### Backend (with Gunicorn)
```bash
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend (static build)
```bash
cd frontend
npm run build
# Serve with any static file server (nginx, serve, etc.)
npx serve -s build -l 3000
```

---

## 👤 Default Credentials

| Role     | Email                       | Password   |
|----------|-----------------------------|------------|
| Admin    | admin@pharmachoice.com      | Admin@1234 |
| Customer | Register via /register form | Your choice|
