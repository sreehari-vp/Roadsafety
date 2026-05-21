import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import routers from original backend package (relative import works from repo root)
from backend.app.routers.auth import router as auth_router
from backend.app.routers.complaints import router as complaints_router
from backend.app.routers.chatbot import router as chatbot_router
from backend.app.routers.analytics import router as analytics_router
# Optional maps router – if exists, otherwise ignore
try:
    from backend.app.routers.maps import router as maps_router
except ImportError:
    maps_router = None

app = FastAPI(
    title="ROADWATCH 2.0 API",
    docs_url="/docs",
    openapi_url="/openapi.json"
)

origins = [
    os.getenv("VERCEL_URL", "https://roadwatch.vercel.app"),
    "https://roadwatch.vercel.app"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers under /api prefix
app.include_router(auth_router, prefix="/api/auth")
app.include_router(complaints_router, prefix="/api/complaints")
app.include_router(chatbot_router, prefix="/api/chatbot")
app.include_router(analytics_router, prefix="/api/analytics")
if maps_router:
    app.include_router(maps_router, prefix="/api/maps")
