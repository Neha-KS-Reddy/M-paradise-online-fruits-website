# M-Paradise - Premium Fruit E-commerce Platform

## 🌟 Project Overview

M-Paradise is a luxury full-stack e-commerce platform for premium fruit delivery. Built with FastAPI, React, and MongoDB, featuring elegant design and comprehensive admin management.

## ✨ Key Features

### Customer Features
- **User Authentication**: Secure JWT-based login and registration
- **Product Catalog**: Browse 8 premium pre-loaded fruits
- **Category Filtering**: Tropical, Citrus, Berries, Stone Fruits, Exotic
- **Search Functionality**: Find products quickly
- **Shopping Cart**: Add, update, and remove items
- **Checkout**: Support for both COD and UPI payments
- **Order History**: Track all past orders with status updates
- **Responsive Design**: Premium luxury aesthetic with Cormorant Garamond and Inter fonts

### Admin Features
- **Separate Admin Login**: Username-based authentication (adminNeha/Userpassword)
- **Product Management**: Full CRUD operations (Create, Read, Update, Delete)
- **Order Management**: View all orders, update status, delete orders
- **Inventory Control**: Manage stock levels and pricing
- **User Dashboard**: Separate admin interface from customer site

## 🎨 Design Highlights

- **Premium Typography**: Cormorant Garamond for headings, Inter for body text
- **Sophisticated Color Palette**: Warm browns (#8b7355), cream backgrounds (#faf9f6)
- **Luxury Feel**: Glass-morphism effects, elegant shadows, smooth animations
- **Professional Layout**: Clean, spacious design with attention to detail

## 🔐 Admin Credentials

```
Username: adminNeha
Password: Userpassword
```

## 💳 Payment Options

1. **Cash on Delivery (COD)**: Pay when you receive
2. **UPI Payment**: Use mobile number 91+ 9008573453

## 📦 Pre-loaded Products

1. Dragon Fruit - ₹299.99/kg (Exotic)
2. Japanese Mango - ₹499.99/kg (Tropical)
3. Persian Lime - ₹149.99/kg (Citrus)
4. Organic Strawberries - ₹349.99/kg (Berries)
5. Golden Kiwi - ₹279.99/kg (Exotic)
6. Pink Guava - ₹199.99/kg (Tropical)
7. Blood Orange - ₹229.99/kg (Citrus)
8. Premium Avocado - ₹399.99/kg (Exotic)

## 🏗️ Technical Stack

### Backend
- **Framework**: FastAPI 0.110.1
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: JWT tokens with bcrypt password hashing
- **Validation**: Pydantic models

### Frontend
- **Framework**: React 19.0.0
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: Shadcn/UI components
- **Icons**: Lucide React
- **Notifications**: Sonner for toast messages

## 📁 Project Structure

```
mparadise_complete_code/
├── backend/
│   ├── server.py          # Main FastAPI application
│   ├── .env              # Environment variables
│   └── requirements.txt  # Python dependencies
└── frontend/
    ├── src/
    │   ├── App.js        # Main React component
    │   ├── App.css       # Global styles
    │   ├── pages/        # All page components
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── AdminLogin.js
    │   │   ├── ProductDetail.js
    │   │   ├── Cart.js
    │   │   ├── Checkout.js
    │   │   ├── Profile.js
    │   │   └── AdminDashboard.js
    │   └── components/ui/ # Shadcn UI components
    ├── package.json
    └── .env
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Python 3.11+
- MongoDB (running on localhost:27017)
- Yarn package manager

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Setup

```bash
cd frontend
yarn install
yarn start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8001

## 🗄️ Database

- **Database Name**: mparadise_db
- **Collections**:
  - `users` - User accounts
  - `products` - Product catalog
  - `carts` - Shopping carts
  - `orders` - Order history

## 🔑 Environment Variables

### Backend (.env)
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="mparadise_db"
CORS_ORIGINS="*"
JWT_SECRET="mparadise-secret-key-2025"
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## 📱 User Flow

1. **Browse Products**: View all fruits on home page
2. **Filter & Search**: Use category filters or search bar
3. **Add to Cart**: Select quantity and add items
4. **Register/Login**: Create account or sign in
5. **Checkout**: Enter delivery details and choose payment method
6. **Order Confirmation**: Order is placed and tracked in profile

## 👨‍💼 Admin Flow

1. **Admin Login**: Use admin credentials (separate from user login)
2. **Manage Products**: Add, edit, or delete products
3. **Manage Orders**: View all orders, update status, or delete
4. **Inventory Control**: Update stock levels and prices

## 🎯 Key Routes

### Customer Routes
- `/` - Home page with product catalog
- `/login` - User login
- `/register` - User registration
- `/product/:id` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Checkout page
- `/profile` - User profile and order history

### Admin Routes
- `/admin-login` - Admin login (separate)
- `/admin` - Admin dashboard with full CRUD

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin-login` - Admin login
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products
- `GET /api/products/{id}` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/{id}` - Update product (admin)
- `DELETE /api/products/{id}` - Delete product (admin)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item
- `DELETE /api/cart/{product_id}` - Remove item
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/all` - Get all orders (admin)
- `PUT /api/orders/{id}` - Update order status (admin)
- `DELETE /api/orders/{id}` - Delete order (admin)

### Seed Data
- `POST /api/seed` - Seed initial products (auto-called on first load)

## 🎨 Design System

### Colors
- Primary: #8b7355 (Warm Brown)
- Background: #faf9f6 (Cream)
- Text: #2c2416 (Dark Brown)
- Secondary Text: #5c4f3f
- Accent: #a88968

### Typography
- Headings: Cormorant Garamond (Serif)
- Body: Inter (Sans-serif)
- Font Scale: 14px - 64px

### Components
- Pill-shaped buttons with hover effects
- Glass-morphism cards
- Smooth transitions (0.3s)
- Elegant shadows and depth

## 🔒 Security Features

- JWT token authentication
- Bcrypt password hashing
- Protected routes for admin and authenticated users
- CORS configuration
- Input validation with Pydantic

## 📝 Notes

- Products are automatically seeded on first API call
- Free delivery on all orders
- Admin cannot add items to cart (admin-only dashboard)
- JWT tokens expire after 7 days
- Separate authentication flow for admin vs users

## 🚀 Production Deployment

For production deployment:
1. Update MONGO_URL to production database
2. Change JWT_SECRET to a secure random string
3. Update CORS_ORIGINS to specific domains
4. Set REACT_APP_BACKEND_URL to production API URL
5. Build frontend: `yarn build`
6. Serve static files with nginx or similar

## 📧 Support

For any issues or questions regarding M-Paradise platform, please contact the development team.

---

**© 2025 M-Paradise. Premium fruits for a premium lifestyle.**
