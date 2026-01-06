import asyncio
from sqlalchemy.future import select
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker
from app.core.db import engine

async def dump_raw_bookings():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        # Use raw SQL to avoid Pydantic/Enum validation
        result = await session.execute(text("SELECT id, status FROM booking"))
        rows = result.all()
        with open("raw_dump.txt", "w") as f:
            for row in rows:
                f.write(f"ID: {row.id} | Status: '{row.status}'\n")
        print("Dumped raw bookings to raw_dump.txt")

if __name__ == "__main__":
    loop = asyncio.get_event_loop()
    loop.run_until_complete(dump_raw_bookings())
