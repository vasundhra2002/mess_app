import asyncio
from sqlalchemy.future import select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.db import engine
from app.models import Booking

async def dump_bookings():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        result = await session.execute(select(Booking))
        bookings = result.scalars().all()
        print("\n--- BOOKINGS DUMP ---")
        for b in bookings:
            print(f"ID: {b.id} | Status: '{b.status}' | UserID: {b.user_id}")
        print("---------------------\n")

if __name__ == "__main__":
    loop = asyncio.get_event_loop()
    loop.run_until_complete(dump_bookings())
