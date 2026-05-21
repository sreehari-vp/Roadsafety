import os
import httpx
from typing import Tuple, Optional

GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

async def get_coords(address: str) -> Optional[Tuple[float, float, str]]:
    """Return (lat, lng, formatted_address) for a given address using Google Maps Geocoding API.
    Returns None if API key missing or request fails.
    """
    if not GOOGLE_MAPS_API_KEY:
        return None
    url = "https://maps.googleapis.com/maps/api/geocode/json"
    params = {"address": address, "key": GOOGLE_MAPS_API_KEY}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, params=params)
            data = resp.json()
            if data.get("status") == "OK" and data.get("results"):
                result = data["results"][0]
                location = result["geometry"]["location"]
                formatted = result.get("formatted_address", address)
                return (location["lat"], location["lng"], formatted)
    except Exception as e:
        print(f"Geocode error: {e}")
    return None
