import asyncio
from sqlalchemy import text
from app.core.db import engine

async def nuke_db():
    async with engine.begin() as conn:
        print("Starting Database Nuke...")
        
        # 1. Drop all tables
        # query tables
        result = await conn.execute(text("SELECT tablename FROM pg_tables WHERE schemaname = 'public'"))
        tables = result.scalars().all()
        for table in tables:
            print(f"Dropping table: {table}")
            await conn.execute(text(f'DROP TABLE IF EXISTS "{table}" CASCADE'))
            
        # 2. Drop all custom types (enums)
        # generic query for user created types in public
        result = await conn.execute(text("SELECT typname FROM pg_type WHERE typnamespace = 'public'::regnamespace AND typtype = 'e'"))
        types = result.scalars().all()
        for t in types:
            print(f"Dropping type: {t}")
            await conn.execute(text(f'DROP TYPE IF EXISTS "{t}" CASCADE'))
            
        print("Database Nuke Complete.")

if __name__ == "__main__":
    asyncio.run(nuke_db())
