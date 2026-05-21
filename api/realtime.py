import os
from typing import Any, Dict
import json

# Choose provider via env var (default Pusher)
PROVIDER = os.getenv("REALTIME_PROVIDER", "pusher").lower()

if PROVIDER == "pusher":
    from pusher import Pusher
    pusher_client = Pusher(
        app_id=os.getenv("PUSHER_APP_ID"),
        key=os.getenv("PUSHER_KEY"),
        secret=os.getenv("PUSHER_SECRET"),
        cluster=os.getenv("PUSHER_CLUSTER"),
        ssl=True,
    )
    def broadcast(event: str, data: Dict[str, Any]):
        pusher_client.trigger("roadwatch-channel", event, data)
else:
    # Placeholder for future providers (e.g., Ably, Supabase Realtime)
    def broadcast(event: str, data: Dict[str, Any]):
        raise NotImplementedError(f"Realtime provider '{PROVIDER}' not implemented.")
