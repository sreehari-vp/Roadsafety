import datetime
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app import models, auth
from app.routes import auth as auth_router, complaints as complaints_router, chatbot as chatbot_router, analytics as analytics_router
from app.websocket import manager

# Create database tables automatically
Base.metadata.create_all(bind=engine)

# Database seeding for Chennai Velachery roads if empty
def seed_database():
    db = SessionLocal()
    try:
        # Check if authority and users exist
        authority = db.query(models.User).filter(models.User.email == "admin@roadwatch.org").first()
        if not authority:
            admin_pwd = auth.get_password_hash("admin123")
            authority = models.User(
                email="admin@roadwatch.org",
                hashed_password=admin_pwd,
                full_name="Chennai Smart City Admin",
                phone_number="+91 98765 43210",
                role="authority"
            )
            db.add(authority)
            
        demo_user = db.query(models.User).filter(models.User.email == "user@roadwatch.org").first()
        if not demo_user:
            user_pwd = auth.get_password_hash("user123")
            demo_user = models.User(
                email="user@roadwatch.org",
                hashed_password=user_pwd,
                full_name="Vignesh Kumar",
                phone_number="+91 87654 32109",
                role="user"
            )
            db.add(demo_user)
        
        db.commit()

        # Seed initial complaints if empty
        if db.query(models.Complaint).count() == 0:
            initial_complaints = [
                {
                    "title": "Severe Crater Potholes on Velachery Main Road",
                    "road_name": "Velachery Main Road",
                    "complaint_type": "Pothole",
                    "severity": "HIGH",
                    "status": "RED",
                    "description": "Large potholes near the Velachery flyover landing. Very dangerous for two-wheelers during night time.",
                    "latitude": 12.9802,
                    "longitude": 80.2223,
                    "ai_summary": "AI detected HIGH risk pothole complaint near Velachery flyover landing. Highly critical for bike riders."
                },
                {
                    "title": "Road Flooding after Rains on Taramani Link Road",
                    "road_name": "Taramani Link Road",
                    "complaint_type": "Water logging",
                    "severity": "CRITICAL",
                    "status": "YELLOW",
                    "description": "Entire lane is waterlogged under the bridge, forcing traffic to single lane. Water level is about 1.5 feet.",
                    "latitude": 12.9856,
                    "longitude": 80.2312,
                    "ai_summary": "AI classified: CRITICAL water logging. Multiple reports of traffic blocks and minor skid incidents under Taramani bridge."
                },
                {
                    "title": "Illegal Commercial Garbage Dump on Vijaya Nagar Road",
                    "road_name": "Vijaya Nagar Road",
                    "complaint_type": "Garbage",
                    "severity": "MEDIUM",
                    "status": "GREEN",
                    "description": "Piles of plastic and organic waste from hotels dumped on the footpath.",
                    "latitude": 12.9788,
                    "longitude": 80.2208,
                    "ai_summary": "AI processed: MEDIUM severity garbage dump. Located at Vijaya Nagar junction pedestrian pathway."
                },
                {
                    "title": "Broken Street Light - Pitch Dark Lane on Dhandeeswaram Road",
                    "road_name": "Dhandeeswaram Road",
                    "complaint_type": "Broken street light",
                    "severity": "MEDIUM",
                    "status": "YELLOW",
                    "description": "Three consecutive street lamps are out since last Friday. Extremely dark and prone to anti-social activities.",
                    "latitude": 12.9815,
                    "longitude": 80.2185,
                    "ai_summary": "AI classified: Broken street lights causing darkness. High security risk warning generated."
                },
                {
                    "title": "Acute Traffic Gridlock at Rajalakshmi Nagar Junction",
                    "road_name": "Rajalakshmi Nagar Main Road",
                    "complaint_type": "Traffic issue",
                    "severity": "HIGH",
                    "status": "RED",
                    "description": "Unregulated parking of transport vehicles near junction causing hours of standstill during peak times.",
                    "latitude": 12.9734,
                    "longitude": 80.2198,
                    "ai_summary": "AI detected: High traffic congestion due to illegal parking obstruction. Smart alert pushed."
                },
                {
                    "title": "Deep Pothole at Station Road Junction",
                    "road_name": "Station Road",
                    "complaint_type": "Pothole",
                    "severity": "LOW",
                    "status": "GREEN",
                    "description": "Small pothole starting to expand right in the center of the lane.",
                    "latitude": 12.9760,
                    "longitude": 80.2240,
                    "ai_summary": "AI resolved: LOW severity pothole reported. Successfully patched by the corporation team."
                },
                {
                    "title": "Major Accident Risk due to Loose Gravel on Baby Nagar Road",
                    "road_name": "Baby Nagar Road",
                    "complaint_type": "Accident risk",
                    "severity": "HIGH",
                    "status": "RED",
                    "description": "Stones and gravel left after laying storm water drain. Vehicles are slipping while taking turns.",
                    "latitude": 12.9830,
                    "longitude": 80.2265,
                    "ai_summary": "AI alert: Accident risk from loose construction gravel on curves. Local civic body notified."
                }
            ]

            for comp in initial_complaints:
                db_c = models.Complaint(
                    user_id=demo_user.id,
                    title=comp["title"],
                    road_name=comp["road_name"],
                    complaint_type=comp["complaint_type"],
                    severity=comp["severity"],
                    status=comp["status"],
                    description=comp["description"],
                    latitude=comp["latitude"],
                    longitude=comp["longitude"],
                    ai_summary=comp["ai_summary"]
                )
                db.add(db_c)
                db.commit()
                db.refresh(db_c)
                
                # Add historical logs
                log = models.TimelineLog(
                    complaint_id=db_c.id,
                    status="RED",
                    comment="Complaint successfully lodged.",
                    author_name="Vignesh Kumar",
                    created_at=db_c.created_at - datetime.timedelta(days=2)
                )
                db.add(log)
                
                if comp["status"] in ["YELLOW", "GREEN"]:
                    log2 = models.TimelineLog(
                        complaint_id=db_c.id,
                        status="YELLOW",
                        comment="Assigned to local field engineer. Inspection complete.",
                        author_name="Chennai Smart City Admin",
                        created_at=db_c.created_at - datetime.timedelta(days=1)
                    )
                    db.add(log2)
                    
                if comp["status"] == "GREEN":
                    log3 = models.TimelineLog(
                        complaint_id=db_c.id,
                        status="GREEN",
                        comment="Repairs completed and verified. Marking as resolved.",
                        author_name="Chennai Smart City Admin",
                        created_at=db_c.created_at
                    )
                    db.add(log3)
            
            db.commit()
    finally:
        db.close()

seed_database()

app = FastAPI(title="ROADWATCH 2.0 Backend", description="AI Powered Smart Road Monitoring & Incident Management Platform")

# CORS middleware config
allowed_origins_raw = settings.ALLOWED_ORIGINS
if allowed_origins_raw == "*":
    allowed_origins = ["*"]
else:
    allowed_origins = [origin.strip() for origin in allowed_origins_raw.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint for Render
@app.get("/health")
def health():
    return {"status": "healthy"}

# Include Routers
app.include_router(auth_router.router, prefix="/api")
app.include_router(complaints_router.router, prefix="/api")
app.include_router(chatbot_router.router, prefix="/api")
app.include_router(analytics_router.router, prefix="/api")

@app.get("/")
def home():
    return {"message": "ROADWATCH 2.0 Backend is running smoothly!"}

# WebSocket route for real-time map markers & status syncing
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Maintain connection and listen for heartbeat/messages if needed
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
