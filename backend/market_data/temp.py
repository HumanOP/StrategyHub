# Import necessary modules
import asyncio
import json
import ssl
import upstox_client
import websockets
from google.protobuf.json_format import MessageToDict

import time

import os
import data_and_script.marketData_pb2 as pb
import pandas as pd
from pytz import timezone


def get_market_data_feed_authorize(api_version, configuration):
    """Get authorization for market data feed."""
    api_instance = upstox_client.WebsocketApi(
        upstox_client.ApiClient(configuration))
    api_response = api_instance.get_market_data_feed_authorize(api_version)
    return api_response


def decode_protobuf(buffer):
    """Decode protobuf message."""
    feed_response = pb.FeedResponse()
    feed_response.ParseFromString(buffer)
    return feed_response




def parse_feed_message(message):
    if message.get("type") != "live_feed":
        return None
    result = []
    feeds = message.get("feeds", {})
    current_ts = int(message.get("currentTs", 0))

    india_tz = timezone("Asia/Kolkata")

    for instrument_key, data in feeds.items():
        ltpc = data.get("ltpc", {})
        ltt = int(ltpc.get("ltt", 0))  # Last traded time (timestamp)
        result.append({
            "instrument": instrument_key,
            "ltp": ltpc.get("ltp"),  # Last traded price
            "ltt": pd.to_datetime(ltt, unit="ms").tz_localize("UTC").tz_convert(india_tz),  # Convert to datetime[ns] in Indian timezone
            "ltq": ltpc.get("ltq"),  # Last traded quantity
        })

    return result





async def fetch_market_data():
    """Fetch market data using WebSocket and print it."""

    # Create default SSL context
    ssl_context = ssl.create_default_context()
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE

    # Configure OAuth2 access token for authorization
    configuration = upstox_client.Configuration()

    api_version = '2.0'
    configuration.access_token = "eyJ0eXAiOiJKV1QiLCJrZXlfaWQiOiJza192MS4wIiwiYWxnIjoiSFMyNTYifQ.eyJzdWIiOiIyUkNaUEgiLCJqdGkiOiI2NzViZWM5YWJkZmUyZTc0YjgxYTg1N2YiLCJpc011bHRpQ2xpZW50IjpmYWxzZSwiaWF0IjoxNzM0MDc3NTk0LCJpc3MiOiJ1ZGFwaS1nYXRld2F5LXNlcnZpY2UiLCJleHAiOjE3MzQxMjcyMDB9.nw7fQ--cJffU41ngyycbaDs_MFA_kMiOS3ZnDeqp8EQ"

    # Get market data feed authorization
    response = get_market_data_feed_authorize(
        api_version, configuration)

    # Connect to the WebSocket with SSL context
    async with websockets.connect(response.data.authorized_redirect_uri, ssl=ssl_context) as websocket:
        print('Connection established')

        await asyncio.sleep(1)  # Wait for 1 second

        # Data to be sent over the WebSocket
        data = {
            "guid": "someguid",
            "method": "sub",
            "data": {
                "mode": "ltpc",
                "instrumentKeys": ["NSE_FO|47433"]
            }
        }

        # Convert data to binary and send over WebSocket
        binary_data = json.dumps(data).encode('utf-8')
        await websocket.send(binary_data)
        file = open(f'NSE_FO|47433.txt', 'a')
        # Continuously receive and decode data from WebSocket
        while True:
            try:
                current_time = pd.Timestamp.now(tz=timezone("Asia/Kolkata"))
                if current_time.hour >= 15 and current_time.minute >= 30:
                    break

                message = await websocket.recv()
                decoded_data = decode_protobuf(message)

                # Convert the decoded data to a dictionary
                data_dict = MessageToDict(decoded_data)

                # Print the dictionary representation
                result = parse_feed_message(data_dict)
                file.write(f"{result}\n")
                file.flush()  # Flush data to disk immediately
                os.fsync(file.fileno())  # Ensure changes are written to the file system
                
            except KeyboardInterrupt:
                print("Keyboard interrupt received. Exiting...")
                break
        file.close()


# Execute the function to fetch market data
asyncio.run(fetch_market_data())