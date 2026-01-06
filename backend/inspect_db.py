import asyncio
from sqlalchemy import text
from app.core.db import engine

async def inspect_db():
    async with engine.begin() as conn:
        print("--- Tables ---")
        result = await conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"))
        for row in result:
            print(row[0])
            
        print("\n--- Types (Enums) ---")
        result = await conn.execute(text("SELECT typname FROM pg_type WHERE typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public');"))
        for row in result:
            print(row[0])

if __name__ == "__main__":
    asyncio.run(inspect_db())
