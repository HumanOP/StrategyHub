import json
import ssl
import upstox_client
import websockets
from google.protobuf.json_format import MessageToDict
from collections import deque

import data_and_script.marketData_pb2 as pb

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from fastapi.responses import StreamingResponse
import threading

from logger_config import logger

router = APIRouter()

websocket = None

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

def store_feed(packet, dic):
    """Process and store live feed data."""

    logger.debug(f"{packet}")
    if packet.get("type") != "live_feed":
        return
    logger.debug("Store feed")
    feeds = packet.get("feeds", {})

    # async with data_lock:
    for instrument_key, feed_data in feeds.items():
        ltpc = feed_data.get("ltpc", {})

        # Initialize instrument data with deque if not present
        instrument_data = dic.setdefault( instrument_key, {key: deque(maxlen=60) for key in ['ltt', 'ltp', 'ltq']})

        for key in ['ltt', 'ltp', 'ltq']:
            if key in ltpc:
                instrument_data[key].append(ltpc[key])
            else:
                raise ValueError(f"Key {key} not found in ltpc, this is an edge case, make function more robust")
        
        logger.debug(f"{instrument_data}")
    logger.debug(f"storefeed {dic}")


# async def fetch_market_data(uri, dic):
#     ssl_context = ssl.create_default_context()
#     ssl_context.check_hostname = False
#     ssl_context.verify_mode = ssl.CERT_NONE

#     async with websockets.connect(uri, ssl=ssl_context) as websocket:
#         try:
#             for _ in range(1000): 
#                 message = await websocket.recv()
#                 decoded_data = decode_protobuf(message)

#                 # Convert the decoded data to a dictionary
#                 data_dict = MessageToDict(decoded_data)

#                 # Print the dictionary representation
#                 print(json.dumps(data_dict))
#                 await store_feed(data_dict, dic)
#         except websockets.exceptions.ConnectionClosedOK:
#             print("WebSocket closed gracefully (code 1000).")
#         except websockets.exceptions.ConnectionClosedError as e:
#             print(f"WebSocket closed unexpectedly: {e}")


# async def fetch_market_data(dic,auth):
#     global websocket
#     print("fetching")
#     # ssl_context = ssl.create_default_context()
#     # ssl_context.check_hostname = False
#     # ssl_context.verify_mode = ssl.CERT_NONE

#     # # Configure OAuth2 access token for authorization
#     # configuration = upstox_client.Configuration()

#     # api_version = '2.0'
#     # configuration.access_token = auth
#     # # Get market data feed authorization
    
#     # print("something")
#     # print(type(auth))
#     # response = get_market_data_feed_authorize(
#     #     api_version, configuration)
    
#     # websocket = await websockets.connect(response.data.authorized_redirect_uri, ssl=ssl_context)

#     async with websocket:
#         try:
#             print(1)
#             for _ in range(1): 
#                 print("something2")
#                 message = await websocket.recv()
#                 print(1)
#                 decoded_data = decode_protobuf(message)

#                 # Convert the decoded data to a dictionary
#                 data_dict = MessageToDict(decoded_data)

#                 # Print the dictionary representation
#                 print(json.dumps(data_dict))
#                 await store_feed(data_dict, dic)
#         except Exception as e:
#             print(e)
#         except websockets.exceptions.ConnectionClosedOK:
#             print("WebSocket closed gracefully (code 1000).")
#         except websockets.exceptions.ConnectionClosedError as e:
#             print(f"WebSocket closed unexpectedly: {e}")

import asyncio
async def keep_alive():
    global websocket
    # while True:
    for _ in range(100):
        try:
            if websocket:
                await websocket.ping()
            await asyncio.sleep(0.1)  # Adjust interval as per server requirements
        except websockets.exceptions.ConnectionClosed:
            logger.error("Ping failed: Connection is closed.")
            break
        except Exception as e:
            logger.error(f"Unexpected error in keep_alive: {e}")


async def reconnect_and_restart(dic, auth, instrumentkeys):
    global websocket
    await init_market_data(auth)  # Reinitialize the WebSocket
    await subscribe_market_data(instrumentkeys)  # Resubscribe to the market data feed
    await fetch_market_data(dic, auth , instrumentkeys)  # Restart data fetching


async def fetch_market_data(dic, auth, instrumentkeys):
    global websocket
    # async with websocket:
    #     while True:
    #     # for i in range(1000): 
    #         # print(1)
    #         message = await websocket.recv()
    #         # print(message)
    #         decoded_data = decode_protobuf(message)

    #         # Convert the decoded data to a dictionary
    #         data_dict = MessageToDict(decoded_data)
            
    #         print(data_dict)

    try:
        async with websocket:
            while True:
            # for i in range(1000): 
                # print(1)
                message = await websocket.recv()
                logger.debug(f"{message}")
                decoded_data = decode_protobuf(message)

                # Convert the decoded data to a dictionary
                data_dict = MessageToDict(decoded_data)
                
                logger.debug(f"{data_dict}")
                # Print the dictionary representation
                # print(json.dumps(data_dict))
                
                
                # store_feed(data_dict, dic)
                # print(dic)
                # await dic.put(data_dict)
    except websockets.exceptions.ConnectionClosedOK:
        # print("WebSocket connection closed normally. Attempting to reconnect...")
        await reconnect_and_restart(dic, auth, instrumentkeys)




async def init_market_data(auth):
    global websocket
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
    websocket = await websockets.connect(response.data.authorized_redirect_uri, ssl=ssl_context)
    # print('Connection established')


async def subscribe_market_data(instrument_keys):
    global websocket

    async with websocket:
        data = {
            "guid": "someguid",
            "method": "sub",
            "data": {
                "mode": "ltpc",
                "instrumentKeys": instrument_keys
            }
        }
        binary_data = json.dumps(data).encode('utf-8')
        await websocket.send(binary_data)
        # print('Data sent')



@router.get("/market-data-feed-init")
async def market_data_feed_init(auth):
    await init_market_data(auth)
    return JSONResponse(content={"status": "success"}, status_code=200)

@router.get("/market-data-feed-subscriber")
async def market_data_feed_subscriber(instrument_keys):
    await subscribe_market_data(instrument_keys)
    return JSONResponse(content={"status": "success"}, status_code=200)

@router.get("/market-data-feed-starter")
async def market_data_feed_starter(dic, auth ,instrumentkeys):
    logger.debug(f"{type(dic)}")
    await asyncio.gather(
        fetch_market_data(dic, auth, instrumentkeys),
        keep_alive()
    )

    # await fetch_market_data(dic,auth, instrumentkeys)
    # threading.Thread(target=fetch_market_data, args=(dic,auth)).start()
    return JSONResponse(content={"status": "success"}, status_code=200)
    

