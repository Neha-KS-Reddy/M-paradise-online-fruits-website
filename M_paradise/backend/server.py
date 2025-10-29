from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'mparadise-secret-key-2025')
JWT_ALGORITHM = 'HS256'

# Security
security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ========== MODELS ==========

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class AdminLogin(BaseModel):
    username: str
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    is_admin: bool = False
    created_at: str

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    price: float
    category: str
    image: str
    stock: int
    unit: str = "kg"
    created_at: str

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image: str
    stock: int
    unit: str = "kg"

class CartItem(BaseModel):
    product_id: str
    quantity: float

class CartResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    items: List[dict]
    total: float

class OrderCreate(BaseModel):
    items: List[dict]
    total: float
    payment_method: str  # "COD" or "UPI"
    upi_number: Optional[str] = None
    delivery_address: str
    phone: str

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_email: str
    items: List[dict]
    total: float
    payment_method: str
    upi_number: Optional[str] = None
    delivery_address: str
    phone: str
    status: str = "pending"
    created_at: str

# ========== AUTH HELPERS ==========

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, is_admin: bool = False) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'is_admin': is_admin,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin'):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ========== AUTH ROUTES ==========

@api_router.post("/auth/register")
async def register(user: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "phone": user.phone,
        "is_admin": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(user_id, user.email, False)
    
    return {
        "token": token,
        "user": {
            "id": user_id,
            "name": user.name,
            "email": user.email,
            "is_admin": False
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['email'], user.get('is_admin', False))
    
    return {
        "token": token,
        "user": {
            "id": user['id'],
            "name": user['name'],
            "email": user['email'],
            "is_admin": user.get('is_admin', False)
        }
    }

@api_router.post("/auth/admin-login")
async def admin_login(credentials: AdminLogin):
    # Admin credentials: username: adminNeha, password: Userpassword
    if credentials.username != "adminNeha" or credentials.password != "Userpassword":
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    # Check if admin user exists in DB, create if not
    admin_user = await db.users.find_one({"email": "admin@mparadise.com"})
    if not admin_user:
        admin_id = str(uuid.uuid4())
        admin_user = {
            "id": admin_id,
            "name": "Admin Neha",
            "email": "admin@mparadise.com",
            "password": hash_password("Userpassword"),
            "phone": "9008573453",
            "is_admin": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
    
    token = create_token(admin_user['id'], admin_user['email'], True)
    
    return {
        "token": token,
        "user": {
            "id": admin_user['id'],
            "name": admin_user['name'],
            "email": admin_user['email'],
            "is_admin": True
        }
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ========== PRODUCT ROUTES ==========

@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if category:
        query['category'] = category
    if search:
        query['name'] = {'$regex': search, '$options': 'i'}
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate, admin: dict = Depends(get_admin_user)):
    product_id = str(uuid.uuid4())
    product_doc = {
        "id": product_id,
        **product.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(product_doc)
    return product_doc

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: ProductCreate, admin: dict = Depends(get_admin_user)):
    result = await db.products.update_one(
        {"id": product_id},
        {"$set": product.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    updated = await db.products.find_one({"id": product_id}, {"_id": 0})
    return updated

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

# ========== CART ROUTES ==========

@api_router.get("/cart")
async def get_cart(current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']}, {"_id": 0})
    if not cart:
        return {"items": [], "total": 0}
    
    # Fetch product details for each item
    items_with_details = []
    total = 0
    for item in cart.get('items', []):
        product = await db.products.find_one({"id": item['product_id']}, {"_id": 0})
        if product:
            item_total = product['price'] * item['quantity']
            items_with_details.append({
                **item,
                "product": product,
                "subtotal": item_total
            })
            total += item_total
    
    return {"items": items_with_details, "total": total}

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, current_user: dict = Depends(get_current_user)):
    # Check if product exists
    product = await db.products.find_one({"id": item.product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    cart = await db.carts.find_one({"user_id": current_user['user_id']})
    
    if not cart:
        # Create new cart
        cart = {
            "user_id": current_user['user_id'],
            "items": [{"product_id": item.product_id, "quantity": item.quantity}]
        }
        await db.carts.insert_one(cart)
    else:
        # Update existing cart
        items = cart.get('items', [])
        found = False
        for cart_item in items:
            if cart_item['product_id'] == item.product_id:
                cart_item['quantity'] += item.quantity
                found = True
                break
        
        if not found:
            items.append({"product_id": item.product_id, "quantity": item.quantity})
        
        await db.carts.update_one(
            {"user_id": current_user['user_id']},
            {"$set": {"items": items}}
        )
    
    return {"message": "Item added to cart"}

@api_router.put("/cart/update")
async def update_cart(item: CartItem, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    items = cart.get('items', [])
    for cart_item in items:
        if cart_item['product_id'] == item.product_id:
            cart_item['quantity'] = item.quantity
            break
    
    await db.carts.update_one(
        {"user_id": current_user['user_id']},
        {"$set": {"items": items}}
    )
    
    return {"message": "Cart updated"}

@api_router.delete("/cart/{product_id}")
async def remove_from_cart(product_id: str, current_user: dict = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": current_user['user_id']})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    items = [item for item in cart.get('items', []) if item['product_id'] != product_id]
    
    await db.carts.update_one(
        {"user_id": current_user['user_id']},
        {"$set": {"items": items}}
    )
    
    return {"message": "Item removed from cart"}

@api_router.delete("/cart")
async def clear_cart(current_user: dict = Depends(get_current_user)):
    await db.carts.delete_one({"user_id": current_user['user_id']})
    return {"message": "Cart cleared"}

# ========== ORDER ROUTES ==========

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate, current_user: dict = Depends(get_current_user)):
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "user_id": current_user['user_id'],
        "user_email": current_user['email'],
        **order.model_dump(),
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.orders.insert_one(order_doc)
    
    # Clear cart after order
    await db.carts.delete_one({"user_id": current_user['user_id']})
    
    return order_doc

@api_router.get("/orders", response_model=List[Order])
async def get_user_orders(current_user: dict = Depends(get_current_user)):
    orders = await db.orders.find(
        {"user_id": current_user['user_id']},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    return orders

@api_router.get("/orders/all", response_model=List[Order])
async def get_all_orders(admin: dict = Depends(get_admin_user)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return orders

@api_router.put("/orders/{order_id}")
async def update_order_status(order_id: str, status: str, admin: dict = Depends(get_admin_user)):
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order status updated"}

@api_router.delete("/orders/{order_id}")
async def delete_order(order_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order deleted successfully"}

# ========== SEED DATA ==========

@api_router.post("/seed")
async def seed_data():
    # Check if already seeded
    existing = await db.products.count_documents({})
    if existing > 0:
        return {"message": "Database already seeded"}
    
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Dragon Fruit",
            "description": "Exotic pink dragon fruit with sweet white flesh and tiny black seeds. Rich in antioxidants.",
            "price": 299.99,
            "category": "Exotic",
            "image": "https://images.unsplash.com/photo-1603833797131-3c0a18fcb6b1?w=800",
            "stock": 25,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Japanese Mango",
            "description": "Premium Alphonso variety mango with rich, creamy texture and sweet flavor.",
            "price": 499.99,
            "category": "Tropical",
            "image": "https://images.unsplash.com/photo-1553279768-865429fa0078?w=800",
            "stock": 15,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Persian Lime",
            "description": "Fresh, juicy Persian limes with vibrant green color and tangy flavor.",
            "price": 149.99,
            "category": "Citrus",
            "image": "https://images.unsplash.com/photo-1582169296194-e4d644c48063?w=800",
            "stock": 40,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Organic Strawberries",
            "description": "Premium organic strawberries, hand-picked at peak ripeness for maximum sweetness.",
            "price": 349.99,
            "category": "Berries",
            "image": "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=800",
            "stock": 30,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Golden Kiwi",
            "description": "Sweet golden kiwi with smooth skin and tropical flavor. High in vitamin C.",
            "price": 279.99,
            "category": "Exotic",
            "image": "https://images.unsplash.com/photo-1585059895524-72359e06133a?w=800",
            "stock": 20,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Pink Guava",
            "description": "Aromatic pink guava with sweet-tart flavor and tropical fragrance.",
            "price": 199.99,
            "category": "Tropical",
            "image": "https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=800",
            "stock": 35,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Blood Orange",
            "description": "Distinctive blood oranges with deep red flesh and unique berry-like flavor.",
            "price": 229.99,
            "category": "Citrus",
            "image": "https://images.unsplash.com/photo-1547514701-42782101795e?w=800",
            "stock": 28,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Premium Avocado",
            "description": "Creamy Hass avocados, perfectly ripe and ready to eat. Rich in healthy fats.",
            "price": 399.99,
            "category": "Exotic",
            "image": "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=800",
            "stock": 22,
            "unit": "kg",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.products.insert_many(products)
    return {"message": f"Seeded {len(products)} products"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()