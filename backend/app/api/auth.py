from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api import deps
from app.core import security
from app.core.config import settings
from app.models import User, UserRole
from app.schemas import UserCreate, UserRead, Token

router = APIRouter()

@router.post("/register", response_model=UserRead)
async def register(user_in: UserCreate, session: AsyncSession = Depends(deps.get_session)):
    query = select(User).where(User.email == user_in.email)
    result = await session.execute(query)
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system",
        )
    # First-User-Admin Logic
    query_all = select(User)
    result_all = await session.execute(query_all)
    first_user = result_all.scalars().first()
    
    assigned_role = UserRole.USER
    if not first_user:
        assigned_role = UserRole.ADMIN
    
    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        role=assigned_role, 
        hashed_password=security.get_password_hash(user_in.password),
        age=user_in.age
    )
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user

@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), session: AsyncSession = Depends(deps.get_session)):
    query = select(User).where(User.email == form_data.username)
    result = await session.execute(query)
    user = result.scalars().first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return {
        "access_token": security.create_access_token(
            user.id, expires_delta=access_token_expires
        ),
        "token_type": "bearer",
        "role": user.role
    }

@router.get("/me", response_model=UserRead)
async def read_users_me(current_user: User = Depends(deps.get_current_active_user)):
    return current_user
