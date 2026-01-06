import asyncio
from sqlalchemy.future import select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.db import engine
from app.models import User

async def list_users():
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        result = await session.execute(select(User))
        users = result.scalars().all()
        with open("users_dump.txt", "w") as f:
            for user in users:
                f.write(f"{user.email} - {user.role.value}\n")
        print("Users dumped to users_dump.txt")

if __name__ == "__main__":
    loop = asyncio.get_event_loop()
    loop.run_until_complete(list_users())
