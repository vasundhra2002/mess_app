from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Officers' Mess Booking System"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5433/mess_booking_db"
    # DATABASE_URL: str = "sqlite+aiosqlite:///./mess.db"
    SECRET_KEY: str = "CHANGE_THIS_TO_A_SECURE_SECRET_KEY"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    class Config:
        env_file = ".env"

settings = Settings()
