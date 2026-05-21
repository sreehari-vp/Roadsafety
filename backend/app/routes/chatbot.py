import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import models, schemas, auth
from app.database import get_db
from app.services import chatbot_service
from app.websocket import manager

router = APIRouter(prefix="/chatbot", tags=["AI Chatbot"])

@router.post("", response_model=schemas.ChatResponse)
async def chat(
    chat_req: schemas.ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    session_id = chat_req.session_id or str(uuid.uuid4())
    
    # Process message
    reply, complaint_registered, complaint_data = await chatbot_service.process_chat_message(chat_req.message)
    
    db_complaint = None
    if complaint_registered and complaint_data:
        # Create complaint in database
        db_complaint = models.Complaint(
            user_id=current_user.id if current_user else None,
            title=complaint_data["title"],
            road_name=complaint_data["road_name"],
            complaint_type=complaint_data["complaint_type"],
            severity=complaint_data["severity"],
            status="RED",
            description=complaint_data["description"],
            latitude=complaint_data["latitude"],
            longitude=complaint_data["longitude"],
            ai_summary=complaint_data["ai_summary"]
        )
        db.add(db_complaint)
        db.commit()
        db.refresh(db_complaint)
        
        # Add initial timeline log
        log = models.TimelineLog(
            complaint_id=db_complaint.id,
            status="RED",
            comment="Complaint successfully registered automatically by RoadWatch AI Agent.",
            author_name="System AI"
        )
        db.add(log)
        
        # Save chat messages to history
        db_user_msg = models.ChatMessage(
            session_id=session_id,
            role="user",
            message=chat_req.message
        )
        db_ai_msg = models.ChatMessage(
            session_id=session_id,
            role="assistant",
            message=reply
        )
        db.add(db_user_msg)
        db.add(db_ai_msg)
        db.commit()
        
        # Broadcast to all websocket connections
        payload = {
            "event": "new_complaint",
            "data": {
                "id": db_complaint.id,
                "title": db_complaint.title,
                "road_name": db_complaint.road_name,
                "complaint_type": db_complaint.complaint_type,
                "severity": db_complaint.severity,
                "status": db_complaint.status,
                "latitude": db_complaint.latitude,
                "longitude": db_complaint.longitude,
                "description": db_complaint.description,
                "created_at": db_complaint.created_at.isoformat()
            }
        }
        await manager.broadcast(payload)
        
    else:
        # Just save regular chat message
        db_user_msg = models.ChatMessage(
            session_id=session_id,
            role="user",
            message=chat_req.message
        )
        db_ai_msg = models.ChatMessage(
            session_id=session_id,
            role="assistant",
            message=reply
        )
        db.add(db_user_msg)
        db.add(db_ai_msg)
        db.commit()

    return {
        "reply": reply,
        "session_id": session_id,
        "complaint_registered": complaint_registered,
        "complaint": db_complaint
    }
