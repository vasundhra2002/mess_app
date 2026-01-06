from typing import List, Optional
from datetime import datetime
from enum import Enum
from sqlmodel import Field, SQLModel, Relationship

class UserRole(str, Enum):
    USER = "USER"
    MESS_SECRETARY = "MESS_SECRETARY"
    PMC = "PMC"
    ADMIN = "ADMIN"
    MESS_MANAGER = "MESS_MANAGER"

class BookingStatus(str, Enum):
    PENDING_SECY = "PENDING_SECY"
    PENDING_PMC = "PENDING_PMC"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    CHANGES_REQUESTED = "CHANGES_REQUESTED"

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    role: UserRole = Field(default=UserRole.USER)
    full_name: str
    age: Optional[str] = None # Encrypted in real implementation
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    bookings: List["Booking"] = Relationship(back_populates="user")
    notifications: List["Notification"] = Relationship(back_populates="user")

class Booking(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    start_date: datetime
    end_date: datetime
    reason: str
    status: BookingStatus = Field(default=BookingStatus.PENDING_SECY)
    remarks: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: Optional[User] = Relationship(back_populates="bookings")

class AuditLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    action: str
    user_id: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    details: Optional[str] = None

class NotificationType(str, Enum):
    INFO = "INFO"
    SUCCESS = "SUCCESS"
    WARNING = "WARNING"
    ERROR = "ERROR"

class Notification(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    message: str
    is_read: bool = Field(default=False)
    type: NotificationType = Field(default=NotificationType.INFO)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    user: Optional[User] = Relationship(back_populates="notifications")
