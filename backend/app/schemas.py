from typing import Optional
from datetime import datetime
from pydantic import BaseModel, EmailStr
from app.models import UserRole, BookingStatus

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole = UserRole.USER
    age: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: int
    class Config:
        orm_mode = True

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[UserRole] = None
    age: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    id: Optional[str] = None

class BookingCreate(BaseModel):
    start_date: str
    end_date: str
    reason: str

class BookingRead(BaseModel):
    id: int
    user_id: int
    user: Optional[UserRead] = None
    start_date: datetime
    end_date: datetime
    reason: str
    status: BookingStatus
    remarks: Optional[str]
    created_at: datetime
    class Config:
        orm_mode = True

class BookingUpdate(BaseModel):
    status: Optional[BookingStatus] = None
    remarks: Optional[str] = None
