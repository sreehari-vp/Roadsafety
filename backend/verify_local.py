import httpx
import uuid
import asyncio
import websockets

BASE_URL = "http://127.0.0.1:8000"
WS_URL = "ws://127.0.0.1:8000/ws"

def run_api_tests():
    print(f"Starting Local API verification against: {BASE_URL}")
    client = httpx.Client(timeout=15.0)

    # Test 1: Fetch complaints
    print("\n--- Test 1: Fetching Complaints ---")
    try:
        r = client.get(f"{BASE_URL}/api/complaints")
        print(f"Status Code: {r.status_code}")
        complaints = r.json()
        print(f"Found {len(complaints)} complaints.")
        assert r.status_code == 200, "Complaints fetch failed"
    except Exception as e:
        print(f"Failed to fetch complaints: {e}")
        return False

    # Test 2: User registration
    print("\n--- Test 2: Registering a New User ---")
    test_email = f"user_{uuid.uuid4().hex[:6]}@roadwatch.org"
    reg_data = {
        "email": test_email,
        "password": "testpassword123",
        "full_name": "Test Runner Local",
        "phone_number": "+91 99999 88888",
        "role": "user"
    }
    token = None
    try:
        r = client.post(f"{BASE_URL}/api/auth/signup", json=reg_data)
        print(f"Status Code: {r.status_code}")
        res = r.json()
        print(f"Registration status: {r.status_code == 200}")
        token = res.get("access_token")
        assert r.status_code == 200, "Registration failed"
    except Exception as e:
        print(f"Failed to register user: {e}")
        return False

    # Test 3: User login
    print("\n--- Test 3: Logging In ---")
    login_data = {
        "email": test_email,
        "password": "testpassword123"
    }
    try:
        r = client.post(f"{BASE_URL}/api/auth/login", json=login_data)
        print(f"Status Code: {r.status_code}")
        res = r.json()
        print(f"Login status: {r.status_code == 200}")
        token = res.get("access_token")
        assert r.status_code == 200, "Login failed"
    except Exception as e:
        print(f"Failed to log in: {e}")
        return False

    # Test 4: Chatbot message
    print("\n--- Test 4: AI Chatbot Message ---")
    chat_headers = {}
    if token:
        chat_headers["Authorization"] = f"Bearer {token}"
    chat_data = {
        "message": "I want to report a broken traffic light near Velachery landing flyover.",
        "session_id": str(uuid.uuid4())
    }
    try:
        r = client.post(f"{BASE_URL}/api/chatbot", json=chat_data, headers=chat_headers)
        print(f"Status Code: {r.status_code}")
        res = r.json()
        reply = res.get('reply', '')
        print("Chatbot reply (safe-print):")
        print(reply.encode('ascii', 'backslashreplace').decode('ascii'))
        assert r.status_code == 200, "Chatbot request failed"
    except Exception as e:
        print(f"Failed to fetch chatbot message: {e}")
        return False

    print("\n--- API Tests PASSED ---")
    return True

async def test_ws():
    print("\n--- Test 5: Testing Local WebSocket ---")
    print(f"Connecting to WebSocket: {WS_URL}")
    try:
        async with websockets.connect(WS_URL) as websocket:
            print("Websocket handshake successful!")
            await websocket.send("heartbeat")
            print("Sent heartbeat successfully!")
            print("\n--- WebSocket Test PASSED ---")
            return True
    except Exception as e:
        print(f"Websocket connection failed: {e}")
        return False

async def main():
    api_ok = run_api_tests()
    if api_ok:
        await test_ws()

if __name__ == "__main__":
    asyncio.run(main())
