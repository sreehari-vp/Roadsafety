import os
from pydantic import BaseSettings, Field
from dotenv import load_dotenv

# Load environment variables from .env file into OS environment
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
load_dotenv(dotenv_path=env_path)

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./data/roadwatch.db"
    SECRET_KEY: str = Field(default_factory=lambda: os.urandom(32).hex())
    JWT_SECRET: str = ""
    GEMINI_API_KEY: str = ""
    ALLOWED_ORIGINS: str = "*"
    API_BASE_URL: str = ""
    WS_URL: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    PORT: int = 8000

    def __init__(self, **values):
        super().__init__(**values)
        # Fallback JWT_SECRET to SECRET_KEY if not explicitly set
        if not self.JWT_SECRET:
            self.JWT_SECRET = self.SECRET_KEY

    class Config:
        # Correctly resolve to the backend/ root folder (.env) when nested in backend/app/config/__init__.py
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
