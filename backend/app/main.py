from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
import jwt
import bcrypt
from enum import Enum

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
security = HTTPBearer()

class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"

class User(BaseModel):
    id: int
    email: EmailStr
    name: str
    role: UserRole
    password_hash: str
    addresses: List[dict] = []
    created_at: datetime

class Cake(BaseModel):
    id: int
    name: str
    description: str
    price: float
    image_url: str
    images: List[str] = []
    flavor: str
    occasion: str
    dietary_restrictions: List[str] = []
    sizes: List[str] = []
    frosting_options: List[str] = []
    in_stock: bool = True
    rating: float = 0.0
    reviews_count: int = 0

class Review(BaseModel):
    id: int
    cake_id: int
    user_id: int
    user_name: str
    rating: int
    comment: str
    created_at: datetime

class CartItem(BaseModel):
    cake_id: int
    quantity: int
    size: str
    frosting: str
    custom_message: Optional[str] = None

class Order(BaseModel):
    id: int
    user_id: int
    items: List[dict]
    total: float
    status: str
    shipping_address: dict
    payment_method: str
    created_at: datetime
    estimated_delivery: datetime

class Testimonial(BaseModel):
    id: int
    user_name: str
    rating: int
    comment: str
    created_at: datetime

users_db = []
cakes_db = []
reviews_db = []
orders_db = []
testimonials_db = []
carts_db = {}

users_db.append({
    "id": 1,
    "email": "admin@cakeshop.com",
    "name": "Admin User",
    "role": "admin",
    "password_hash": bcrypt.hashpw("admin123".encode(), bcrypt.gensalt()).decode(),
    "addresses": [],
    "created_at": datetime.now().isoformat()
})

sample_cakes = [
    {
        "id": 1,
        "name": "Chocolate Dream Cake",
        "description": "Rich chocolate cake with smooth chocolate ganache frosting",
        "price": 45.99,
        "image_url": "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
        "images": [
            "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
            "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62"
        ],
        "flavor": "chocolate",
        "occasion": "birthday",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Chocolate Ganache", "Buttercream", "Cream Cheese"],
        "in_stock": True,
        "rating": 4.8,
        "reviews_count": 24
    },
    {
        "id": 2,
        "name": "Vanilla Elegance",
        "description": "Classic vanilla cake with vanilla buttercream and fresh berries",
        "price": 42.99,
        "image_url": "https://images.unsplash.com/photo-1588195538326-c5b1e5b80e0a",
        "images": [
            "https://images.unsplash.com/photo-1588195538326-c5b1e5b80e0a",
            "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3"
        ],
        "flavor": "vanilla",
        "occasion": "wedding",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Vanilla Buttercream", "Whipped Cream", "Swiss Meringue"],
        "in_stock": True,
        "rating": 4.9,
        "reviews_count": 31
    },
    {
        "id": 3,
        "name": "Red Velvet Romance",
        "description": "Luxurious red velvet cake with cream cheese frosting",
        "price": 48.99,
        "image_url": "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e",
        "images": [
            "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e",
            "https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7"
        ],
        "flavor": "red velvet",
        "occasion": "anniversary",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Cream Cheese", "Buttercream"],
        "in_stock": True,
        "rating": 4.7,
        "reviews_count": 18
    },
    {
        "id": 4,
        "name": "Lemon Bliss",
        "description": "Light and refreshing lemon cake with lemon curd filling",
        "price": 44.99,
        "image_url": "https://images.unsplash.com/photo-1519915212116-7cfef71f1d3e",
        "images": [
            "https://images.unsplash.com/photo-1519915212116-7cfef71f1d3e"
        ],
        "flavor": "lemon",
        "occasion": "celebration",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Lemon Buttercream", "Whipped Cream"],
        "in_stock": True,
        "rating": 4.6,
        "reviews_count": 15
    },
    {
        "id": 5,
        "name": "Strawberry Delight",
        "description": "Fresh strawberry cake with strawberry cream frosting",
        "price": 46.99,
        "image_url": "https://images.unsplash.com/photo-1565958011703-44f9829ba187",
        "images": [
            "https://images.unsplash.com/photo-1565958011703-44f9829ba187"
        ],
        "flavor": "strawberry",
        "occasion": "birthday",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Strawberry Cream", "Vanilla Buttercream"],
        "in_stock": True,
        "rating": 4.8,
        "reviews_count": 22
    },
    {
        "id": 6,
        "name": "Carrot Cake Classic",
        "description": "Moist carrot cake with walnuts and cream cheese frosting",
        "price": 43.99,
        "image_url": "https://images.unsplash.com/photo-1621303837174-89787a7d4729",
        "images": [
            "https://images.unsplash.com/photo-1621303837174-89787a7d4729"
        ],
        "flavor": "carrot",
        "occasion": "celebration",
        "dietary_restrictions": [],
        "sizes": ["6 inch", "8 inch", "10 inch"],
        "frosting_options": ["Cream Cheese", "Maple Cream"],
        "in_stock": True,
        "rating": 4.5,
        "reviews_count": 12
    },
    {
        "id": 7,
        "name": "Gluten-Free Chocolate",
        "description": "Delicious gluten-free chocolate cake for dietary needs",
        "price": 49.99,
        "image_url": "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62",
        "images": [
            "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62"
        ],
        "flavor": "chocolate",
        "occasion": "birthday",
        "dietary_restrictions": ["gluten-free"],
        "sizes": ["6 inch", "8 inch"],
        "frosting_options": ["Chocolate Ganache", "Buttercream"],
        "in_stock": True,
        "rating": 4.7,
        "reviews_count": 9
    },
    {
        "id": 8,
        "name": "Vegan Vanilla Wonder",
        "description": "Plant-based vanilla cake with vegan buttercream",
        "price": 47.99,
        "image_url": "https://images.unsplash.com/photo-1535141192574-5d4897c12636",
        "images": [
            "https://images.unsplash.com/photo-1535141192574-5d4897c12636"
        ],
        "flavor": "vanilla",
        "occasion": "celebration",
        "dietary_restrictions": ["vegan"],
        "sizes": ["6 inch", "8 inch"],
        "frosting_options": ["Vegan Buttercream", "Coconut Cream"],
        "in_stock": True,
        "rating": 4.6,
        "reviews_count": 14
    }
]

cakes_db.extend(sample_cakes)

sample_testimonials = [
    {
        "id": 1,
        "user_name": "Sarah Johnson",
        "rating": 5,
        "comment": "The chocolate cake was absolutely divine! Everyone at the party loved it.",
        "created_at": datetime.now().isoformat()
    },
    {
        "id": 2,
        "user_name": "Michael Chen",
        "rating": 5,
        "comment": "Best wedding cake we could have asked for. Beautiful and delicious!",
        "created_at": datetime.now().isoformat()
    },
    {
        "id": 3,
        "user_name": "Emily Davis",
        "rating": 4,
        "comment": "Great service and the cake was fresh. Will order again!",
        "created_at": datetime.now().isoformat()
    }
]

testimonials_db.extend(sample_testimonials)

def create_token(user_id: int, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

def verify_admin(payload: dict = Depends(verify_token)):
    if payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return payload

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/auth/register")
async def register(email: EmailStr, password: str, name: str):
    if any(u["email"] == email for u in users_db):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = len(users_db) + 1
    password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    
    user = {
        "id": user_id,
        "email": email,
        "name": name,
        "role": "user",
        "password_hash": password_hash,
        "addresses": [],
        "created_at": datetime.now().isoformat()
    }
    users_db.append(user)
    
    token = create_token(user_id, "user")
    return {"token": token, "user": {"id": user_id, "email": email, "name": name, "role": "user"}}

@app.post("/api/auth/login")
async def login(email: EmailStr, password: str):
    user = next((u for u in users_db if u["email"] == email), None)
    if not user or not bcrypt.checkpw(password.encode(), user["password_hash"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["role"])
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"]}}

@app.get("/api/auth/me")
async def get_current_user(payload: dict = Depends(verify_token)):
    user = next((u for u in users_db if u["id"] == payload["user_id"]), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"], "addresses": user["addresses"]}

@app.get("/api/cakes")
async def get_cakes(
    flavor: Optional[str] = None,
    occasion: Optional[str] = None,
    dietary: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: Optional[str] = "name"
):
    filtered_cakes = cakes_db.copy()
    
    if flavor:
        filtered_cakes = [c for c in filtered_cakes if c["flavor"] == flavor]
    if occasion:
        filtered_cakes = [c for c in filtered_cakes if c["occasion"] == occasion]
    if dietary:
        filtered_cakes = [c for c in filtered_cakes if dietary in c["dietary_restrictions"]]
    if min_price is not None:
        filtered_cakes = [c for c in filtered_cakes if c["price"] >= min_price]
    if max_price is not None:
        filtered_cakes = [c for c in filtered_cakes if c["price"] <= max_price]
    
    if sort_by == "price_asc":
        filtered_cakes.sort(key=lambda x: x["price"])
    elif sort_by == "price_desc":
        filtered_cakes.sort(key=lambda x: x["price"], reverse=True)
    elif sort_by == "rating":
        filtered_cakes.sort(key=lambda x: x["rating"], reverse=True)
    else:
        filtered_cakes.sort(key=lambda x: x["name"])
    
    return filtered_cakes

@app.get("/api/cakes/{cake_id}")
async def get_cake(cake_id: int):
    cake = next((c for c in cakes_db if c["id"] == cake_id), None)
    if not cake:
        raise HTTPException(status_code=404, detail="Cake not found")
    return cake

@app.get("/api/cakes/{cake_id}/reviews")
async def get_cake_reviews(cake_id: int):
    return [r for r in reviews_db if r["cake_id"] == cake_id]

@app.post("/api/cakes/{cake_id}/reviews")
async def add_review(cake_id: int, rating: int, comment: str, payload: dict = Depends(verify_token)):
    user = next((u for u in users_db if u["id"] == payload["user_id"]), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    review_id = len(reviews_db) + 1
    review = {
        "id": review_id,
        "cake_id": cake_id,
        "user_id": user["id"],
        "user_name": user["name"],
        "rating": rating,
        "comment": comment,
        "created_at": datetime.now().isoformat()
    }
    reviews_db.append(review)
    
    cake = next((c for c in cakes_db if c["id"] == cake_id), None)
    if cake:
        cake["reviews_count"] += 1
        total_rating = cake["rating"] * (cake["reviews_count"] - 1) + rating
        cake["rating"] = total_rating / cake["reviews_count"]
    
    return review

@app.get("/api/cart")
async def get_cart(payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    return carts_db.get(user_id, [])

@app.post("/api/cart")
async def add_to_cart(item: CartItem, payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    if user_id not in carts_db:
        carts_db[user_id] = []
    
    existing_item = next((i for i in carts_db[user_id] if i["cake_id"] == item.cake_id and i["size"] == item.size and i["frosting"] == item.frosting), None)
    if existing_item:
        existing_item["quantity"] += item.quantity
    else:
        carts_db[user_id].append(item.dict())
    
    return {"message": "Item added to cart"}

@app.put("/api/cart/{cake_id}")
async def update_cart_item(cake_id: int, quantity: int, payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    if user_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    item = next((i for i in carts_db[user_id] if i["cake_id"] == cake_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    if quantity <= 0:
        carts_db[user_id].remove(item)
    else:
        item["quantity"] = quantity
    
    return {"message": "Cart updated"}

@app.delete("/api/cart/{cake_id}")
async def remove_from_cart(cake_id: int, payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    if user_id not in carts_db:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    carts_db[user_id] = [i for i in carts_db[user_id] if i["cake_id"] != cake_id]
    return {"message": "Item removed from cart"}

@app.post("/api/orders")
async def create_order(
    shipping_address: dict,
    payment_method: str,
    payload: dict = Depends(verify_token)
):
    user_id = payload["user_id"]
    cart_items = carts_db.get(user_id, [])
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    total = 0
    order_items = []
    for item in cart_items:
        cake = next((c for c in cakes_db if c["id"] == item["cake_id"]), None)
        if cake:
            total += cake["price"] * item["quantity"]
            order_items.append({
                **item,
                "cake_name": cake["name"],
                "price": cake["price"]
            })
    
    order_id = len(orders_db) + 1
    order = {
        "id": order_id,
        "user_id": user_id,
        "items": order_items,
        "total": total,
        "status": "pending",
        "shipping_address": shipping_address,
        "payment_method": payment_method,
        "created_at": datetime.now().isoformat(),
        "estimated_delivery": (datetime.now() + timedelta(days=3)).isoformat()
    }
    orders_db.append(order)
    
    carts_db[user_id] = []
    
    return order

@app.get("/api/orders")
async def get_orders(payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    return [o for o in orders_db if o["user_id"] == user_id]

@app.get("/api/orders/{order_id}")
async def get_order(order_id: int, payload: dict = Depends(verify_token)):
    user_id = payload["user_id"]
    order = next((o for o in orders_db if o["id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["user_id"] != user_id and payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    return order

@app.get("/api/testimonials")
async def get_testimonials():
    return testimonials_db

@app.put("/api/user/profile")
async def update_profile(name: Optional[str] = None, payload: dict = Depends(verify_token)):
    user = next((u for u in users_db if u["id"] == payload["user_id"]), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if name:
        user["name"] = name
    
    return {"message": "Profile updated"}

@app.post("/api/user/addresses")
async def add_address(address: dict, payload: dict = Depends(verify_token)):
    user = next((u for u in users_db if u["id"] == payload["user_id"]), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user["addresses"].append(address)
    return {"message": "Address added"}

@app.get("/api/admin/cakes")
async def admin_get_cakes(payload: dict = Depends(verify_admin)):
    return cakes_db

@app.post("/api/admin/cakes")
async def admin_create_cake(cake: dict, payload: dict = Depends(verify_admin)):
    cake_id = len(cakes_db) + 1
    new_cake = {
        "id": cake_id,
        **cake,
        "rating": 0.0,
        "reviews_count": 0
    }
    cakes_db.append(new_cake)
    return new_cake

@app.put("/api/admin/cakes/{cake_id}")
async def admin_update_cake(cake_id: int, cake: dict, payload: dict = Depends(verify_admin)):
    existing_cake = next((c for c in cakes_db if c["id"] == cake_id), None)
    if not existing_cake:
        raise HTTPException(status_code=404, detail="Cake not found")
    
    existing_cake.update(cake)
    return existing_cake

@app.delete("/api/admin/cakes/{cake_id}")
async def admin_delete_cake(cake_id: int, payload: dict = Depends(verify_admin)):
    global cakes_db
    cakes_db = [c for c in cakes_db if c["id"] != cake_id]
    return {"message": "Cake deleted"}

@app.get("/api/admin/orders")
async def admin_get_orders(payload: dict = Depends(verify_admin)):
    return orders_db

@app.put("/api/admin/orders/{order_id}")
async def admin_update_order(order_id: int, status: str, payload: dict = Depends(verify_admin)):
    order = next((o for o in orders_db if o["id"] == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order["status"] = status
    return order

@app.get("/api/admin/customers")
async def admin_get_customers(payload: dict = Depends(verify_admin)):
    return [{"id": u["id"], "email": u["email"], "name": u["name"], "created_at": u["created_at"]} for u in users_db if u["role"] == "user"]

@app.get("/api/admin/stats")
async def admin_get_stats(payload: dict = Depends(verify_admin)):
    total_revenue = sum(o["total"] for o in orders_db)
    total_orders = len(orders_db)
    total_customers = len([u for u in users_db if u["role"] == "user"])
    
    return {
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_cakes": len(cakes_db)
    }
