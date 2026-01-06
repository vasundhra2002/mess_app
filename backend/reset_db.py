import asyncio
from sqlalchemy import text
from app.core.db import engine

async def reset_db():
    async with engine.begin() as conn:
        await conn.execute(text("DROP TABLE IF EXISTS booking CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS \"user\" CASCADE;")) # Singular user
        await conn.execute(text("DROP TABLE IF EXISTS users CASCADE;"))    # Plural users (old)
        await conn.execute(text("DROP TABLE IF EXISTS auditlog CASCADE;"))
        await conn.execute(text("DROP TABLE IF EXISTS alembic_version CASCADE;"))
        
        # Drop Enums
        await conn.execute(text("DROP TYPE IF EXISTS userrole CASCADE;"))
        await conn.execute(text("DROP TYPE IF EXISTS bookingstatus CASCADE;"))
        await conn.execute(text("DROP TYPE IF EXISTS bookingpurpose CASCADE;"))
    print("Database tables dropped.")

if __name__ == "__main__":
    asyncio.run(reset_db())
