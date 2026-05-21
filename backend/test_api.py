import httpx
import uuid

BASE_URL = "https://36165aafba87e4.lhr.life"

def run_tests():
    print(f"Starting API verification against: {BASE_URL}")
    client = httpx.Client(timeout=15.0)

    # Test 1: Get complaints
    print("\n--- Test 1: Fetching Complaints ---")
    try:
        r = client.get(f"{BASE_URL}/api/complaints")
        print(f"Status Code: {r.status_code}")
        complaints = r.json()
        print(f"Found {len(complaints)} complaints.")
    except Exception as e:
        print(f"Failed to fetch complaints: {e}")

    # Test 2: User registration
    print("\n--- Test 2: Registering a New User ---")
    test_email = f"user_{uuid.uuid4().hex[:6]}@roadwatch.org"
    reg_data = {
        "email": test_email,
        "password": "testpassword123",
        "full_name": "Test Runner",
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
    except Exception as e:
        print(f"Failed to register user: {e}")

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
    except Exception as e:
        print(f"Failed to log in: {e}")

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
        # Encode to ascii with backslashreplace to avoid console crashes on emojis
        print("Chatbot reply (safe-print):")
        print(reply.encode('ascii', 'backslashreplace').decode('ascii'))
    except Exception as e:
        print(f"Failed to fetch chatbot message: {e}")

if __name__ == "__main__":
    run_tests()
