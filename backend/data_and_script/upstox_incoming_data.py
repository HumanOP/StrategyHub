# Import necessary modules
import asyncio
import json
import ssl
import upstox_client
import websockets
from google.protobuf.json_format import MessageToDict
from collections import deque

import data_and_script.marketData_pb2 as pb

# from ws import global_ws_data, store_feed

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



async def store_feed(packet, mandic ):
    """Process and store live feed data."""
    # global global_ws_data
    # print(type(mandic))
    if packet.get("type") != "live_feed":
        return

    feeds = packet.get("feeds", {})

    # async with data_lock:  # Ensure thread-safe access
    for instrument_key, feed_data in feeds.items():
        ltpc = feed_data.get("ltpc", {})

        # Initialize instrument data with deque if not present
        if instrument_key not in mandic:
            mandic[instrument_key] = {key: deque(maxlen=60) for key in ['ltt', 'ltp', 'ltq']}

        # Fetch the nested structure
        instrument_data = mandic[instrument_key]

        for key in ['ltt', 'ltp', 'ltq']:
            if key in ltpc:
                # Update the deque
                instrument_data[key].append(ltpc[key])
            else:
                raise ValueError(f"Key {key} not found in ltpc, this is an edge case, make function more robust")

        # Reassign the updated nested structure to propagate changes
        mandic[instrument_key] = instrument_data
        # print(mandic.get(instrument_key))




async def fetch_market_data(instrument_keys, auth, dic):
    """Fetch market data using WebSocket and print it."""

    # Create default SSL context
    ssl_context = ssl.create_default_context()
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE

    # Configure OAuth2 access token for authorization
    configuration = upstox_client.Configuration()

    api_version = '2.0'
    configuration.access_token = auth
    # Get market data feed authorization
    response = get_market_data_feed_authorize(
        api_version, configuration)
    
    # Connect to the WebSocket with SSL context
    async with websockets.connect(response.data.authorized_redirect_uri, ssl=ssl_context) as websocket:
        print('Connection established')

        await asyncio.sleep(1)  # Wait for 1 second

        # Data to be sent over the WebSocket
        # instrument_keys = ["NSE_FO|47433"]
        data = {
            "guid": "someguid",
            "method": "sub",
            "data": {
                "mode": "ltpc",
                "instrumentKeys": instrument_keys
            }
        }

        # Convert data to binary and send over WebSocket
        binary_data = json.dumps(data).encode('utf-8')
        await websocket.send(binary_data)
        print('Data sent')
        # Continuously receive and decode data from WebSocket
        while True:
            message = await websocket.recv()
            decoded_data = decode_protobuf(message)

            # Convert the decoded data to a dictionary
            data_dict = MessageToDict(decoded_data)

            # Print the dictionary representation
            # print(json.dumps(data_dict))
            # lodic = {}
            # print(data_dict)
            await store_feed(data_dict, dic)
            
            # Put the data in the queue
            # await queue.put(data_dict)
            # await store_feed(data_dict)
            # print("kjhk",global_ws_data)


# def market_data_feed_starter(instrument_keys, auth, dic):
#     """Start the market data feed."""
#     asyncio.run(fetch_market_data(instrument_keys, auth, dic))
async def market_data_feed_starter(instrument_keys, auth, dic):
    """Start the market data feed."""
    await fetch_market_data(instrument_keys, auth, dic)

# instrument_keys = "fjlsle"
# auth = "wejlfljl"
# # Execute the function to fetch market data
# asyncio.run(fetch_market_data(instrument_keys, auth))



