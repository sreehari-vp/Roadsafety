import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app import models, schemas, auth
from app.database import get_db
from app.websocket import manager

router = APIRouter(prefix="/complaints", tags=["Complaints"])

@router.post("", response_model=schemas.ComplaintResponse)
async def create_complaint(
    complaint_data: schemas.ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_current_user)
):
    user_id = current_user.id if current_user else None
    
    # Standard initial status is RED
    db_complaint = models.Complaint(
        user_id=user_id,
        title=complaint_data.title,
        road_name=complaint_data.road_name,
        complaint_type=complaint_data.complaint_type,
        severity=complaint_data.severity,
        status="RED",
        description=complaint_data.description,
        latitude=complaint_data.latitude,
        longitude=complaint_data.longitude
    )
    
    db.add(db_complaint)
    db.commit()
    db.refresh(db_complaint)
    
    # Add initial timeline log
    log = models.TimelineLog(
        complaint_id=db_complaint.id,
        status="RED",
        comment="Complaint successfully registered by user.",
        author_name=current_user.full_name if current_user else "System AI"
    )
    db.add(log)
    db.commit()
    db.refresh(db_complaint)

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
    
    return db_complaint

@router.get("", response_model=List[schemas.ComplaintResponse])
def get_complaints(db: Session = Depends(get_db)):
    return db.query(models.Complaint).order_by(models.Complaint.created_at.desc()).all()

@router.get("/{complaint_id}", response_model=schemas.ComplaintResponse)
def get_complaint(complaint_id: int, db: Session = Depends(get_db)):
    complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint

@router.patch("/{complaint_id}/status", response_model=schemas.ComplaintResponse)
async def update_complaint_status(
    complaint_id: int,
    status_update: schemas.ComplaintUpdateStatus,
    db: Session = Depends(get_db),
    current_authority: models.User = Depends(auth.get_current_authority)
):
    complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    valid_statuses = ["RED", "YELLOW", "GREEN"]
    if status_update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status value")
        
    complaint.status = status_update.status
    complaint.updated_at = datetime.datetime.utcnow()
    
    # Add timeline log
    log = models.TimelineLog(
        complaint_id=complaint.id,
        status=status_update.status,
        comment=status_update.comment or f"Status updated to {status_update.status} by authority.",
        author_name=current_authority.full_name
    )
    db.add(log)
    db.commit()
    db.refresh(complaint)
    
    # Broadcast to all websocket connections
    payload = {
        "event": "update_complaint",
        "data": {
            "id": complaint.id,
            "status": complaint.status,
            "comment": status_update.comment,
            "updated_at": complaint.updated_at.isoformat()
        }
    }
    await manager.broadcast(payload)
    
    return complaint
