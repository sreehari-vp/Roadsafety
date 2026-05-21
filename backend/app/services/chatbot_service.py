import json
import re
import httpx
from typing import Dict, Any, Tuple, Optional
from app.config import settings
from app.utils.geocode import get_coords

# Predefined road list centered around Velachery, Chennai with coordinates
VELACHERY_ROADS = {
    "velachery main road": {"lat": 12.9802, "lng": 80.2223},
    "taramani link road": {"lat": 12.9856, "lng": 80.2312},
    "vijaya nagar road": {"lat": 12.9788, "lng": 80.2208},
    "dhandeeswaram road": {"lat": 12.9815, "lng": 80.2185},
    "rajalakshmi nagar main road": {"lat": 12.9734, "lng": 80.2198},
    "bypass road": {"lat": 12.9755, "lng": 80.2215},
    "guindy national park road": {"lat": 12.9912, "lng": 80.2289},
    "inner ring road": {"lat": 12.9845, "lng": 80.2112},
    "station road": {"lat": 12.9760, "lng": 80.2240},
    "baby nagar road": {"lat": 12.9830, "lng": 80.2265}
}

DEFAULT_COORDS = {"lat": 12.9802, "lng": 80.2223}

def extract_complaint_heuristics(message: str) -> Dict[str, Any]:
    """
    Intelligent local heuristics scanner that extracts details from natural text.
    Used as primary classification for fast local response or fallback when Gemini is unavailable.
    """
    msg_lower = message.lower()
    
    # 1. Detect category
    category = "Pothole"  # default
    if "pothole" in msg_lower or "pit" in msg_lower or "crater" in msg_lower:
        category = "Pothole"
    elif "water" in msg_lower or "flood" in msg_lower or "clog" in msg_lower or "drain" in msg_lower or "logging" in msg_lower:
        category = "Water logging"
    elif "garbage" in msg_lower or "waste" in msg_lower or "trash" in msg_lower or "dump" in msg_lower:
        category = "Garbage"
    elif "traffic" in msg_lower or "jam" in msg_lower or "block" in msg_lower or "congestion" in msg_lower:
        category = "Traffic issue"
    elif "light" in msg_lower or "dark" in msg_lower or "lamp" in msg_lower or "street light" in msg_lower:
        category = "Broken street light"
    elif "accident" in msg_lower or "danger" in msg_lower or "risk" in msg_lower or "crash" in msg_lower or "hazard" in msg_lower:
        category = "Accident risk"

    # 2. Detect road
    road_name = "Velachery Main Road"  # default
    coordinates = DEFAULT_COORDS
    found_road = False
    
    for road, coords in VELACHERY_ROADS.items():
        if road in msg_lower:
            road_name = road.title()
            coordinates = coords
            found_road = True
            break
            
    # Try general extraction if not matched
    if not found_road:
        match = re.search(r'(?:near|at|on|along)\s+([a-zA-Z\s]+(?:road|street|nagar|link|lane|bypass))', msg_lower)
        if match:
            road_name = match.group(1).strip().title()
            # Generate a slightly offset coordinate around Velachery to avoid overlapping markers
            import random
            coordinates = {
                "lat": DEFAULT_COORDS["lat"] + random.uniform(-0.012, 0.012),
                "lng": DEFAULT_COORDS["lng"] + random.uniform(-0.012, 0.012)
            }

    # 3. Detect severity
    severity = "MEDIUM"
    if "critical" in msg_lower or "severe" in msg_lower or "extremely dangerous" in msg_lower or "blocking main" in msg_lower or "emergency" in msg_lower:
        severity = "CRITICAL"
    elif "high" in msg_lower or "danger" in msg_lower or "terrible" in msg_lower or "huge" in msg_lower:
        severity = "HIGH"
    elif "low" in msg_lower or "minor" in msg_lower or "small" in msg_lower:
        severity = "LOW"

    # 4. Generate AI summary
    summary = f"Reported {category.lower()} issue near {road_name}. Text states: '{message}'"

    return {
        "title": f"AI Report: {category} on {road_name}",
        "road_name": road_name,
        "complaint_type": category,
        "severity": severity,
        "description": message,
        "latitude": coordinates["lat"],
        "longitude": coordinates["lng"],
        "ai_summary": summary
    }

async def run_gemini_nlp(message: str) -> Optional[Dict[str, Any]]:
    """
    Calls the Gemini API to parse natural language complaints into a structured JSON.
    """
    if not settings.GEMINI_API_KEY:
        return None
        
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
    headers = {"Content-Type": "application/json"}
    
    prompt = f"""
    You are an expert NLP parser for a smart city complaint management system called ROADWATCH 2.0.
    Analyze the user's road complaint message and extract structured information as JSON.
    
    Valid Complaint Types: "Pothole", "Water logging", "Garbage", "Traffic issue", "Broken street light", "Accident risk"
    Valid Severity Levels: "LOW", "MEDIUM", "HIGH", "CRITICAL"
    
    Chennai Road Predefined List (If matched, use it. Otherwise extract the road/street name):
    - "Velachery Main Road" (lat: 12.9802, lng: 80.2223)
    - "Taramani Link Road" (lat: 12.9856, lng: 80.2312)
    - "Vijaya Nagar Road" (lat: 12.9788, lng: 80.2208)
    - "Dhandeeswaram Road" (lat: 12.9815, lng: 80.2185)
    - "Rajalakshmi Nagar Main Road" (lat: 12.9734, lng: 80.2198)

    Respond ONLY with a JSON block. No markdown, no triple backticks.
    Format:
    {{
      "is_complaint": true/false (whether this text is a road complaint),
      "title": "Short title describing the issue",
      "road_name": "Road/Street name extracted",
      "complaint_type": "One of valid types",
      "severity": "One of valid levels",
      "latitude": float coordinates (e.g., 12.9802 if matched to predefined, otherwise close to it),
      "longitude": float coordinates,
      "ai_summary": "Professional, detailed summary of the issue written by AI"
    }}

    User Message: "{message}"
    """
    
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(url, headers=headers, json=payload)
            if response.status_code == 200:
                data = response.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                # Clean markdown JSON block formatting if present
                text_clean = re.sub(r"^```json\s*|\s*```$", "", text, flags=re.MULTILINE).strip()
                parsed = json.loads(text_clean)
                if parsed.get("is_complaint"):
                    return parsed
            return None
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return None

async def process_chat_message(message: str) -> Tuple[str, bool, Optional[Dict[str, Any]]]:
    """
    Processes the chat message.
    Returns:
        reply (str): The response message for the user.
        complaint_registered (bool): True if a complaint was successfully parsed and registered.
        complaint_data (dict): The structured data of the registered complaint.
    """
    msg_lower = message.lower()
    
    # Check if user is asking general questions or greeting
    greetings = ["hi", "hello", "hey", "who are you", "help", "good morning", "good afternoon"]
    if any(msg_lower.startswith(g) or msg_lower == g for g in greetings):
        reply = (
            "Hello! I am ROADWATCH 2.0 AI Assistant. 🚨\n\n"
            "I can help you monitor and report road safety issues. Just describe what you see, e.g.:\n"
            "- *'There's a massive pothole causing traffic on Taramani Link Road'* \n"
            "- *'Water logging near Vijaya Nagar Road after the rain'* \n\n"
            "What road issue would you like to report today?"
        )
        return reply, False, None
        
    # Attempt to use Gemini first, fallback to robust heuristic parser
    gemini_data = await run_gemini_nlp(message)
    if gemini_data:
        complaint_data = gemini_data
    else:
        # Fallback to local heuristic extractor
        complaint_data = extract_complaint_heuristics(message)
        
    # Prefer exact coordinates from predefined road list if available
    road_key = complaint_data["road_name"].lower()
    if road_key in VELACHERY_ROADS:
        exact = VELACHERY_ROADS[road_key]
        complaint_data["latitude"], complaint_data["longitude"] = exact["lat"], exact["lng"]
    else:
        # Otherwise, use Google Geocoding to obtain coordinates
        address = f"{complaint_data['road_name']}, Chennai, India"
        coords = await get_coords(address)  # returns (lat, lng, formatted_address) or None
        if coords:
            complaint_data["latitude"], complaint_data["longitude"], _ = coords
        else:
            # fallback to heuristic coordinates (already present)
            pass

    # If a valid complaint, return success prompt
    category = complaint_data["complaint_type"]
    road = complaint_data["road_name"]
    severity = complaint_data["severity"]
    
    reply = (
        f"🤖 **ROADWATCH AI Agent:** Thank you for reporting! I have successfully registered a new incident:\n\n"
        f"📍 **Location:** {road}\n"
        f"📂 **Category:** {category}\n"
        f"⚠️ **Severity:** {severity}\n"
        f"📝 **AI Summary:** {complaint_data['ai_summary']}\n\n"
        f"I have added a **RED marker** to the live map and notified Chennai Smart City authorities immediately."
    )
    
    return reply, True, complaint_data
