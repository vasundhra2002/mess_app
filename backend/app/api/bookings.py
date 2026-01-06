from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.api import deps
from app.models import Booking, User, UserRole, BookingStatus, Notification, NotificationType
from app.schemas import BookingCreate, BookingRead, BookingUpdate

router = APIRouter()

@router.post("/", response_model=BookingRead)
async def create_booking(
    booking_in: BookingCreate,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    try:
        if datetime.fromisoformat(booking_in.start_date) >= datetime.fromisoformat(booking_in.end_date):
            raise HTTPException(status_code=400, detail="End date must be after start date")

        booking = Booking(
            user_id=current_user.id,
            start_date=datetime.fromisoformat(booking_in.start_date),
            end_date=datetime.fromisoformat(booking_in.end_date),
            reason=booking_in.reason,
            status=BookingStatus.PENDING_SECY,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid date format: {e}")
    except Exception as e:
        await session.rollback()
        import traceback
        traceback.print_exc() # Print to server logs
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

    session.add(booking)
    try:
        await session.commit()
        await session.refresh(booking)
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")
        
    
    # Notify Mess Secretary
    query_secy = select(User).where(User.role == UserRole.MESS_SECRETARY)
    result_secy = await session.execute(query_secy)
    secys = result_secy.scalars().all()
    
    for secy in secys:
        notification = Notification(
            user_id=secy.id,
            message=f"New booking request from {current_user.full_name}",
            type=NotificationType.INFO,
        )
        session.add(notification)
        
    await session.commit()

    return booking

@router.get("/", response_model=List[BookingRead])
async def read_bookings(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    
    query = select(Booking).options(selectinload(Booking.user))
    
    if current_user.role == UserRole.USER:
        query = query.where(Booking.user_id == current_user.id)
    elif current_user.role == UserRole.PMC:
         # PMC should not see requests until Secy approves them (PENDING_PMC)
         # They can see APPROVED/REJECTED history, but not PENDING_SECY
         query = query.where(Booking.status != BookingStatus.PENDING_SECY)
    elif current_user.role in [UserRole.MESS_SECRETARY, UserRole.MESS_MANAGER, UserRole.ADMIN]:
         pass # Secretary/Manager/Admin see all to manage flow or view stats
    
    booking_result = await session.execute(query.offset(skip).limit(limit))
    return booking_result.scalars().all()

@router.put("/{booking_id}", response_model=BookingRead)
async def update_booking(
    booking_id: int,
    booking_in: BookingUpdate,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    try:
        query = select(Booking).where(Booking.id == booking_id).options(selectinload(Booking.user))
        result = await session.execute(query)
        booking = result.scalars().first()
        
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Permission check
        if current_user.role == UserRole.USER:
             # User can only update if status is CHANGES_REQUESTED and they are setting it to PENDING_SECY (Resubmit)
             if booking.status != BookingStatus.CHANGES_REQUESTED:
                 raise HTTPException(status_code=403, detail="Users cannot update booking status unless changes are requested")
             if booking_in.status != BookingStatus.PENDING_SECY:
                 raise HTTPException(status_code=400, detail="Can only resubmit to Secretary")
        
        if current_user.role == UserRole.MESS_SECRETARY:
            # Secretary can only move PENDING_SECY -> PENDING_PMC or REJECTED
            # Secretary can only move PENDING_SECY -> PENDING_PMC or REJECTED or CHANGES_REQUESTED
            if booking_in.status not in [BookingStatus.PENDING_PMC, BookingStatus.REJECTED, BookingStatus.CHANGES_REQUESTED]:
                 raise HTTPException(status_code=400, detail="Secretary can only Recommend, Reject, or Return to User")
        
        if current_user.role == UserRole.PMC:
            # PMC can only move PENDING_PMC -> APPROVED or REJECTED
            # PMC can only move PENDING_PMC -> APPROVED or REJECTED or PENDING_SECY (Return)
            if booking_in.status not in [BookingStatus.APPROVED, BookingStatus.REJECTED, BookingStatus.PENDING_SECY]:
                 raise HTTPException(status_code=400, detail="PMC can only Approve, Reject, or Return to Secretary")
            # Ensure they are not trying to approve something that hasn't cleared Secy yet
            if booking.status == BookingStatus.PENDING_SECY:
                 raise HTTPException(status_code=400, detail="Cannot approve booking before Secretary recommendation")

        if booking_in.status:
            # Create Notifications
            if booking_in.status == BookingStatus.PENDING_PMC:
                # Notify PMC
                query_pmc = select(User).where(User.role == UserRole.PMC)
                res_pmc = await session.execute(query_pmc)
                pmcs = res_pmc.scalars().all()
                for pmc in pmcs:
                    session.add(Notification(
                        user_id=pmc.id, 
                        message=f"New booking forwarded by Secretary (ID: {booking.id})",
                        type=NotificationType.INFO
                    ))
            elif booking_in.status in [BookingStatus.APPROVED, BookingStatus.REJECTED, BookingStatus.CHANGES_REQUESTED]:
                # Notify User
                session.add(Notification(
                    user_id=booking.user_id,
                    message=f"Your booking (ID: {booking.id}) has been {booking_in.status.replace('_', ' ').lower()}",
                    type=NotificationType.SUCCESS if booking_in.status == BookingStatus.APPROVED else NotificationType.WARNING
                ))
            elif booking_in.status == BookingStatus.PENDING_SECY:
                 # If returned from PMC to Secy
                 if current_user.role == UserRole.PMC:
                      query_secy = select(User).where(User.role == UserRole.MESS_SECRETARY)
                      res_secy = await session.execute(query_secy)
                      secys = res_secy.scalars().all()
                      for secy in secys:
                           session.add(Notification(
                                user_id=secy.id,
                                message=f"Booking (ID: {booking.id}) returned by PMC",
                                type=NotificationType.WARNING
                           ))
                 # If resubmitted by User
                 elif current_user.role == UserRole.USER:
                      query_secy = select(User).where(User.role == UserRole.MESS_SECRETARY)
                      res_secy = await session.execute(query_secy)
                      secys = res_secy.scalars().all()
                      for secy in secys:
                           session.add(Notification(
                                user_id=secy.id,
                                message=f"Booking (ID: {booking.id}) resubmitted by User",
                                type=NotificationType.INFO
                           ))

            booking.status = booking_in.status
        if booking_in.remarks:
            booking.remarks = booking_in.remarks
            
        session.add(booking)
        await session.commit()
        await session.refresh(booking)
        return booking

    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        import traceback
        error_msg = f"Update Booking Error: {str(e)}\n{traceback.format_exc()}"
        print(error_msg)
        with open("error_log.txt", "a") as f:
            f.write(f"\n--- ERROR {datetime.utcnow()} ---\n{error_msg}\n")
        raise HTTPException(status_code=500, detail=f"Update failed: {str(e)}")

@router.delete("/{booking_id}")
async def delete_booking(
    booking_id: int,
    current_user: User = Depends(deps.get_current_active_user),
    session: AsyncSession = Depends(deps.get_session),
):
    booking = await session.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Only current user can delete their own booking
    if booking.user_id != current_user.id:
        if current_user.role != UserRole.ADMIN: # Admins can force delete if needed
            raise HTTPException(status_code=403, detail="Not authorized to delete this booking")
    
    # Check status - can only delete if PENDING_SECY
    if booking.status != BookingStatus.PENDING_SECY:
        raise HTTPException(status_code=400, detail="Cannot withdraw booking that has already been processed or forwarded")

    await session.delete(booking)
    await session.commit()
    
    return {"message": "Booking withdrawn successfully"}
