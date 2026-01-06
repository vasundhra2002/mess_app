import asyncio
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker
from app.core.db import engine
from app.models import User, UserRole

async def promote_user():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        result = await session.execute(select(User).where(User.email == "debug_pmc_v2@gmail.com"))
        user = result.scalars().first()
        if user:
            user.role = UserRole.PMC
            await session.commit()
            print(f"Promoted {user.email} to {user.role}")
        else:
            print("User not found")

if __name__ == "__main__":
    loop = asyncio.get_event_loop()
    loop.run_until_complete(promote_user())
