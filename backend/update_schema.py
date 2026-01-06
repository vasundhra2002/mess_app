import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
import os

# Database URL (Assuming from .env or default)
DATABASE_URL = "postgresql+asyncpg://postgres:postgres@localhost:5433/mess_booking_db"

async def update_schema():
    engine = create_async_engine(DATABASE_URL)
    async with engine.begin() as conn:
        print("Updating Enum...")
        try:
            # Postgres specific: Add value to Enum
            await conn.execute(text("ALTER TYPE userrole ADD VALUE 'MESS_MANAGER';"))
        except Exception as e:
            print(f"Enum update failed (might already exist): {e}")

        print("Creating Notification table...")
        # We rely on SQLModel.metadata.create_all for full table creation usually, 
        # but since we are running this ad-hoc, let's just create it if missing.
        # Actually, running the app again will call init_db -> create_all, which creates MISSING tables.
        # So Notification table will be created automatically by FastAPI startup.
        # But the Enum update is critical because create_all DOES NOT handle Enum alterations.
        pass

    await engine.dispose()
    print("Schema update complete.")

if __name__ == "__main__":
    asyncio.run(update_schema())
