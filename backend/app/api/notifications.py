from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.api import deps
from app.models import Notification, User
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()

class NotificationRead(BaseModel):
    id: int
    message: str
    is_read: bool
    type: str
    created_at: datetime
    class Config:
        orm_mode = True

@router.get("/", response_model=List[NotificationRead])
async def read_notifications(
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    query = select(Notification).where(Notification.user_id == current_user.id).order_by(Notification.created_at.desc())
    result = await session.execute(query.offset(skip).limit(limit))
    return result.scalars().all()

@router.put("/{notification_id}/read")
async def mark_as_read(
    notification_id: int,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    notification = await session.get(Notification, notification_id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    notification.is_read = True
    session.add(notification)
    await session.commit()
    return {"message": "Notification marked as read"}

@router.put("/read-all")
async def mark_all_as_read(
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    query = select(Notification).where(Notification.user_id == current_user.id, Notification.is_read == False)
    result = await session.execute(query)
    notifications = result.scalars().all()
    
    for n in notifications:
        n.is_read = True
        session.add(n)
    
    await session.commit()
    return {"message": "All notifications marked as read"}
