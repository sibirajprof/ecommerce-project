# OmniMarket — Dynamic E-Commerce & Restaurant Ordering Platform

A full-stack e-commerce application built with **React.js + Django REST Framework + MySQL** supporting:
1. Online Product Shopping
2. Restaurant Food Ordering
3. Cash on Delivery / Pay Later Ordering (with distinguishable Product & Restaurant orders)
4. Separate Administrator Dashboard

## Tech Stack
- **Frontend:** React.js (Vite), React Router DOM, Axios, HTML5, CSS3, JavaScript
- **Backend:** Python, Django 5, Django REST Framework, SimpleJWT, Django Filter, Django CORS Headers
- **Database:** MySQL 8.0+ locally; PostgreSQL or MySQL via `DATABASE_URL` when hosted

## 1. MySQL Database Setup
Log in to MySQL (Workbench or CLI) and create the database:
```sql
CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Backend Setup (Django)
```bash
cd backend
python -m venv venv

# Windows PowerShell:
venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit backend/.env and set DB_PASSWORD to your MySQL password
```
*(If `mysqlclient` fails to install on Windows, install `PyMySQL` and uncomment the two lines in `backend/config/__init__.py`.)*

For deployment, set `DATABASE_URL` to the hosted database's connection URL. When set, it overrides the local MySQL `DB_*` settings. For Render, add the database URL in the web service's Environment settings and run `python manage.py migrate` as the Pre-Deploy Command rather than the Build Command.
The backend allows HTTPS origins on `*.vercel.app` for Vercel deployments; add any custom frontend origin to `CORS_ALLOWED_ORIGINS`.

Run migrations, create an admin user, and optionally load sample data:
```bash
python manage.py makemigrations accounts products restaurants cart orders
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_data
python manage.py runserver
```
Backend runs at `http://127.0.0.1:8000` (Django Admin at `http://127.0.0.1:8000/admin/`).

## 3. Frontend Setup (React)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## 4. Seeded Demo Accounts (after running `python manage.py seed_data`)
- **Admin:** `admin@omnimarket.local` / `Admin@12345`
- **Customer:** `customer@omnimarket.local` / `Customer@12345`
*(Change these credentials immediately before deploying anywhere.)*

## 5. REST API Reference
### Authentication (`/api/auth/`)
- `POST /api/auth/register/` — Register a new customer
- `POST /api/auth/login/` — Obtain JWT access & refresh tokens
- `POST /api/auth/token/refresh/` — Refresh access token
- `POST /api/auth/logout/` — Blacklist refresh token
- `GET / PUT / PATCH /api/auth/profile/` — Current user profile
- `GET /api/auth/admin/users/` — Admin: list users
- `PATCH /api/auth/admin/users/<id>/` — Admin: update user active/role

### Products (`/api/products/`)
- `GET /api/products/categories/` — List product categories
- `POST /api/products/categories/` — Admin: create category
- `PUT / PATCH / DELETE /api/products/categories/<id>/` — Admin: manage category
- `GET /api/products/` — List/search/filter products (`?search=`, `?category=`, `?featured=`, `?ordering=`)
- `GET /api/products/<id>/` — Product details
- `POST / PUT / PATCH / DELETE /api/products/` — Admin: full CRUD (supports `multipart/form-data` image upload)

### Restaurants & Food (`/api/restaurants/`)
- `GET /api/restaurants/` — List/search/filter restaurants (`?search=`, `?cuisine=`, `?available=`, `?featured=`)
- `GET /api/restaurants/<id>/` — Restaurant details
- `GET /api/restaurants/<id>/menu/` — Food menu for a restaurant
- `POST / PUT / PATCH / DELETE /api/restaurants/` — Admin: restaurant CRUD
- `GET / POST / PUT / PATCH / DELETE /api/restaurants/food-categories/` — Food category CRUD (admin writes)
- `GET /api/restaurants/food-items/` — Global food search/filter (`?search=`, `?restaurant=`, `?category=`, `?is_veg=`, `?available=`, `?featured=`)
- `GET / POST / PUT / PATCH / DELETE /api/restaurants/food-items/<id>/` — Food item CRUD (admin writes)

### Cart (`/api/cart/`)
- `GET /api/cart/` — View cart with grouped totals
- `POST /api/cart/items/` — Add product or food item (`item_type`, `product` or `food_item`, `quantity`)
- `PATCH /api/cart/items/<id>/` — Update item quantity
- `DELETE /api/cart/items/<id>/` — Remove item
- `DELETE /api/cart/clear/` — Clear entire cart

### Orders (`/api/orders/`)
- `POST /api/orders/create/` — Place order(s) from cart (COD / Pay Later; creates separate Product & Restaurant orders automatically)
- `GET /api/orders/` — Customer's order history (`?order_type=`, `?status=`)
- `GET /api/orders/<id>/` — Order details
- `POST /api/orders/<id>/cancel/` — Cancel own pending order (restores product stock)
- `GET /api/orders/admin/stats/` — Admin dashboard statistics
- `GET /api/orders/admin/all/` — Admin: list all orders (`?order_type=`, `?status=`, `?search=`)
- `PATCH /api/orders/admin/<id>/status/` — Admin: update order status

## 6. Testing & Verification Checklist
1. Register a customer, log in, update profile.
2. Browse Products and Restaurants, test search and category filters.
3. Add both a product and a restaurant food item to the cart.
4. Checkout using Cash on Delivery — confirm separate `Product Order` and `Restaurant Order` IDs are created.
5. Verify stock decrements in MySQL / Admin.
6. Log in as Admin and test `/admin-dashboard` CRUD for Products, Restaurants, Food Items, Orders, and Users.
7. Verify non-admin JWT tokens receive `403 Forbidden` on admin endpoints.

## 7. GitHub Upload Guide
```bash
git init
git add .
git commit -m "Initial commit: OmniMarket full-stack e-commerce and restaurant platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
