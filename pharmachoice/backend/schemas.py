from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from models import UserRole, OrderStatus
import re

# ─── Auth Schemas ───────────────────────────────────────────────
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    phone: str
    pin_code: str
    address: str
    password: str

    @validator("pin_code")
    def validate_pin(cls, v):
        if not re.match(r"^\d{6}$", v):
            raise ValueError("PIN code must be exactly 6 digits")
        return v

    @validator("phone")
    def validate_phone(cls, v):
        if not re.match(r"^\d{10}$", v):
            raise ValueError("Phone must be 10 digits")
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    pin_code: str
    address: str
    role: UserRole
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: UserRole
    user_id: int
    name: str

# ─── Category Schemas ────────────────────────────────────────────
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class CategoryResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Drug Schemas ─────────────────────────────────────────────────
class DrugCreate(BaseModel):
    name: str
    category_id: int
    original_price: float
    discount_percent: float = 0.0
    stock: int
    description: Optional[str] = None
    manufacturer: Optional[str] = None

    @validator("discount_percent")
    def validate_discount(cls, v):
        if not 0 <= v <= 100:
            raise ValueError("Discount must be between 0 and 100")
        return v

    @validator("original_price")
    def validate_price(cls, v):
        if v <= 0:
            raise ValueError("Price must be positive")
        return v

    @validator("stock")
    def validate_stock(cls, v):
        if v < 0:
            raise ValueError("Stock cannot be negative")
        return v

class DrugUpdate(BaseModel):
    name: Optional[str] = None
    category_id: Optional[int] = None
    original_price: Optional[float] = None
    discount_percent: Optional[float] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    manufacturer: Optional[str] = None

class DrugResponse(BaseModel):
    id: int
    name: str
    category_id: int
    original_price: float
    discount_percent: float
    discounted_price: float
    stock: int
    description: Optional[str]
    manufacturer: Optional[str]
    category: CategoryResponse
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Order Schemas ────────────────────────────────────────────────
class CartItem(BaseModel):
    drug_id: int
    quantity: int

    @validator("quantity")
    def validate_qty(cls, v):
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v

class OrderCreate(BaseModel):
    items: List[CartItem]
    shipping_address: str

class OrderItemResponse(BaseModel):
    id: int
    drug_id: int
    quantity: int
    unit_price: float
    subtotal: float
    drug: DrugResponse

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    user_id: int
    status: OrderStatus
    total_amount: float
    shipping_address: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse]
    user: UserResponse

    class Config:
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: OrderStatus
