import asyncio
import sys
import os
sys.path.append(os.getcwd())

from sqlmodel import SQLModel
from app.core.db import engine
from app.models import User, Booking, AuditLog # Import models to register them

async def create_tables():
    print("Creating tables...")
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
    print("Tables created successfully!")

if __name__ == "__main__":
    asyncio.run(create_tables())
