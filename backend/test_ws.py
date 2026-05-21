import asyncio
import websockets

async def test_ws():
    uri = "wss://36165aafba87e4.lhr.life/ws"
    print(f"Connecting to WebSocket: {uri}")
    try:
        async with websockets.connect(uri) as websocket:
            print("Websocket handshake successful!")
            # Send a test heartbeat
            await websocket.send("heartbeat")
            print("Sent heartbeat successfully!")
    except Exception as e:
        print(f"Websocket connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_ws())
