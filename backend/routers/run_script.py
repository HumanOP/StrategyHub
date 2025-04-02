from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse

from multiprocessing import Manager
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import anyio
import asyncio
import threading
import queue
import re
import pandas as pd
import time
import json
import functools


from data_and_script.script_data_starter import subscribe_market_and_add_script
from logger_config import logger

router = APIRouter(tags=["Run Script"])

def convert_trading_symbol(trading_symbol: str) -> str:
    underlying = re.match(r"[A-Z]+", trading_symbol).group()
    match = re.search(r"(\d{6})([CP])(\d+)", trading_symbol)
    if match:
        expiry = match.group(1)
        option_type = match.group(2) + 'E'
        strike_price = match.group(3)
    else:
        raise ValueError("Invalid trading symbol format")

    expiry_date = pd.to_datetime(expiry, format='%y%m%d').strftime('%d %b %y').upper()

    new_trading_symbol = f"{underlying} {strike_price} {option_type} {expiry_date}"
    return new_trading_symbol

# # Example usage
# trading_symbol = "NIFTY250227C22500"
# new_trading_symbol = convert_trading_symbol(trading_symbol)
# print(new_trading_symbol)

def convert_new_trading_symbol(new_trading_symbol: str) -> str:
    match = re.match(r"([A-Z]+) (\d+) ([CP]E) (\d{2} [A-Z]{3} \d{2})", new_trading_symbol)
    if match:
        underlying = match.group(1)
        strike_price = match.group(2)
        option_type = match.group(3)[0]
        expiry_date = pd.to_datetime(match.group(4), format='%d %b %y').strftime('%y%m%d')
    else:
        raise ValueError("Invalid new trading symbol format")

    trading_symbol = f"{underlying}{expiry_date}{option_type}{strike_price}"
    return trading_symbol

# # Example usage
# new_trading_symbol = "NIFTY 22500 CE 27 FEB 25"
# trading_symbol = convert_new_trading_symbol(new_trading_symbol)
# print(trading_symbol)

@router.get("/temp")
async def temp():
    return {"message": "Hello World"}

class TradingViewPayload(BaseModel):
    symbol: str
    price: float
    condition: str
    alert_message: str

@router.post("/webhook")
async def webhook(payload: TradingViewPayload, request: Request):
    # Log the incoming request for debugging
    logger.info(f"Received webhook: {payload}")
    logger.debug(f"Request headers:  {request.headers}")
    logger.debug(f"Request :  {request}")

    # Optional: You can verify the authenticity of the request here
    # Example: Verify if the request contains a specific token or secret
    secret_token = "your-secret-token"
    received_token = request.headers.get("X-Webhook-Secret")

    if received_token != secret_token:
        raise HTTPException(status_code=403, detail="Forbidden")

    # Process the payload
    if payload.condition == "buy":
        logger.info(f"Trigger Buy action for {payload.symbol} at {payload.price}")
    elif payload.condition == "sell":
        logger.info(f"Trigger Sell action for {payload.symbol} at {payload.price}")
    else:
        logger.error(f"Unknown condition: {payload.condition}")

    # Respond to TradingView
    return {"status": "OK"}


manager = None
manDict = None
scriptDict = {}

frontend_to_server_dict = {}
tradingview_to_server_dict = {}
symbol_to_scriptID = {}

script_to_server_queue = asyncio.Queue()

def init_manager():
    global manager
    global manDict
    global scriptDict
    manager = Manager()
    manDict = manager.dict()  


def shutdown_manager_and_scripts():
    global manager
    global scriptDict
    global frontend_to_server_dict, tradingview_to_server_dict, symbol_to_scriptID

    for q_dict in [frontend_to_server_dict, tradingview_to_server_dict]:
        for q in q_dict.values():
            q.put(None)  # Sentinel to signal shutdown to the generator

    # Terminate each script process
    for script_id, script in scriptDict.items():
        try:
            script.terminate()
            script.join(timeout=3)  # Wait up to 3 seconds for graceful exit
            if script.is_alive():
                logger.warning(f"{script_id} is still alive after join.")
            else:
                logger.info(f"{script_id} terminated.")
        except Exception as e:
            logger.warning(f"Failed to terminate {script_id}: {e}")

    # Clear dictionaries
    scriptDict.clear()
    frontend_to_server_dict.clear()
    tradingview_to_server_dict.clear()
    symbol_to_scriptID.clear()

    # Shutdown the multiprocessing manager
    manager.shutdown()
    logger.info("Manager and all script-related queues cleared successfully.")



class ScriptData(BaseModel):
    authToken: Optional[str] = None
    scriptID: Optional[str] = None
    scriptName: str
    underlyingName: str
    exchange: str
    strikePrice: float
    optionType: str
    expiry: str
    quantity: Optional[int] = None
    sl: Optional[float] = None
    trailSlStep: Optional[float] = None
    trailSl: Optional[float] = None
    tp: Optional[float] = None
    trailTpStep: Optional[float] = None
    trailTp: Optional[float] = None
    gridTopLevel: Optional[float] = None
    gridBottomLevel: Optional[float] = None
    gridInterval: Optional[float] = None
    incrementInProfitForTrail: Optional[float] = None
    trailTakeProfitBy: Optional[float] = None
    trailStopLossBy: Optional[float] = None
    sqoffEndTime: Optional[str] = None
    # instrumentKey: Optional[str] = None


form_data_store: List[ScriptData] = []



@router.post("/submit_option_form")
async def submit_form(data: ScriptData):
    global scriptDict
    global frontend_to_server_dict
    global manDict
    global symbol_to_scriptID
    auth_token = data.authToken

    logger.info(f"Form Data Received: {data}")

    scriptID, symbol  = await subscribe_market_and_add_script(auth_token, data, manDict, scriptDict, frontend_to_server_dict)
    symbol_to_scriptID[symbol] = scriptID
    
    data.authToken = None
    data.scriptID = scriptID
    form_data_store.append(data) 
    return {"message": "Form submitted successfully!", "data": data}

@router.get("/get_option_forms")
async def get_forms():
    return form_data_store

async def event_from_script():
    while True:
        event = await script_to_server_queue.get()
        yield f"{{data: {event}\n\n}}"
        logger.debug(f"Script event sending to frontend: {event}")

@router.get("/send_sse_to_frontend_from_server")
async def send_sse_to_frontend_from_server():
    return StreamingResponse(event_from_script(), media_type="text/event-stream")

class Payload(BaseModel):
    script_id: str
    type: str
    message: str
    timestamp: str
    data: dict

@router.post("/get_sse_from_script_to_server")
async def get_sse_from_script_to_server(payload: Payload):    
    await script_to_server_queue.put(payload.model_dump())
    return {"message": "Data received successfully!"}

@router.get("/lolbhai_abhi_ke_lie")
async def stream_events():
    async def event_generator():
        while True:
            data = await script_to_server_queue.get()       # Wait for data in the queue
            yield f"data: {json.dumps(data)}\n\n"           # Ensure the data is a JSON string
    return StreamingResponse(event_generator(), media_type="text/event-stream")

# import json
# def put_event_in_queue(script_id, event):
#     global frontend_to_server_dict
#     """Add an event to the queue synchronously."""
#     if script_id not in frontend_to_server_dict:
#         raise KeyError(f"Script ID {script_id} not found.")
    
#     frontend_to_server_dict[script_id].put(json.loads(event))

# @router.post("/send_event_to_server_from_frontend")
# async def send_event_to_server_from_fronted(script_id, event: str):
#     try:
#         # Add event to the queue in a thread-safe way
#         print(event)
#         await anyio.to_thread.run_sync(put_event_in_queue, script_id, event)
#         return {"message": "Event added successfully"}
#     except KeyError:
#         raise HTTPException(status_code=404, detail="Script ID not found.")



# def get_event_from_queue(script_id):
#     global frontend_to_server_dict
#     """Fetch an event from the queue synchronously."""
#     return frontend_to_server_dict[script_id].get()

# async def event_from_frontend(script_id):
#     while True:
#     # for _ in range(20):
#         # Use anyio to call the synchronous queue method in a thread-safe manner
#         event = await anyio.to_thread.run_sync(get_event_from_queue, script_id)
#         # print(event)
#         yield f"{{data: {event}\n\n}}"

# @router.get("/get_sse_from_server_to_script")
# async def get_sse_from_server_to_script(script_id: str):
#     return StreamingResponse(event_from_frontend(script_id), media_type="text/event-stream")

def put_event_in_queue(script_id, event):
    global frontend_to_server_dict
    """Add an event to the queue synchronously."""
    if script_id not in frontend_to_server_dict:
        raise KeyError(f"Script ID {script_id} not found.")
    
    frontend_to_server_dict[script_id].put(json.loads(event))

class DataRequest(BaseModel):
    key: str
    data: str

@router.post("/send_event_to_server_from_frontend")
async def send_event_to_server_from_fronted(request: DataRequest):
    global frontend_to_server_dict
    logger.debug("Data recieved")
    key = request.key
    data = request.data
    
    if key not in frontend_to_server_dict:              # Create a new queue if key doesn't exist in the shared dictionary
        frontend_to_server_dict[key] = queue.Queue()

    frontend_to_server_dict[key].put(data)              # Put the data into the queue
    return {"message": "Data added successfully"}
    # try:
    #     # Add event to the queue in a thread-safe way
    #     print(event)
    #     await anyio.to_thread.run_sync(put_event_in_queue, script_id, event)
    #     return {"message": "Event added successfully"}
    # except KeyError:
    #     raise HTTPException(status_code=404, detail="Script ID not found.")

def get_event_from_queue(script_id):
    global frontend_to_server_dict
    """Fetch an event from the queue synchronously."""
    return frontend_to_server_dict[script_id].get()

def get_event_from_queue_non_blocking(script_id):
    global frontend_to_server_dict
    if script_id not in frontend_to_server_dict:
        raise KeyError(f"Script ID {script_id} not found.")
    try:
        return frontend_to_server_dict[script_id].get_nowait()
    except queue.Empty:
        return None

async def event_from_frontend(script_id):
    # while True:
    for i in range(5):
        # event = await anyio.to_thread.run_sync(get_event_from_queue, script_id)
        # yield f"{{data: {event}\n\n}}"
        event = await anyio.to_thread.run_sync(get_event_from_queue_non_blocking, script_id)
        if event is not None:
            logger.debug(f"{event}")
            yield f"{json.dumps(event)}\n"
        await asyncio.sleep(0.5) 
        
async def event_stream(key: str):
    q = frontend_to_server_dict.get(key)
    if q is None:
        raise HTTPException(status_code=404, detail="Key not found")

    logger.debug(f"Data streaming for {key}")

    try:
        while True:
            # Handle timeout inside a wrapper
            def get_or_none():
                try:
                    return q.get(timeout=5)
                except queue.Empty:
                    return "__KEEP_ALIVE__"

            data = await anyio.to_thread.run_sync(get_or_none)

            if data == "__KEEP_ALIVE__":
                yield f": keep-alive\n\n"
                continue

            if data is None:
                logger.info(f"Received shutdown signal for {key}")
                yield f"event: closed\ndata: {{\"message\": \"server shutdown\"}}\n\n"
                break

            json_data = json.dumps({"message": data})
            yield f"data: {json_data}\n\n"
    finally:
        logger.info(f"SSE stream closed for {key}")

        
@router.get("/get_sse_from_server_to_script")
async def get_sse_from_server_to_script(script_id: str):
    global frontend_to_server_dict
    logger.debug("Received request from script for frontend.")
    if script_id not in frontend_to_server_dict:
        frontend_to_server_dict[script_id] = queue.Queue()

    response = StreamingResponse(event_stream(script_id), media_type="text/event-stream")
    response.headers["Cache-Control"] = "no-cache"
    response.headers["Connection"] = "keep-alive"
    response.headers["Content-Type"] = "text/event-stream"
    return response  
    

async def trading_view_event_stream(key: str):
    q = tradingview_to_server_dict.get(key)
    if q is None:
        raise HTTPException(status_code=404, detail="Key not found")

    logger.debug(f"Data streaming for TradingView {key}")

    try:
        while True:
            def get_or_none():
                try:
                    return q.get(timeout=5)
                except queue.Empty:
                    return "__KEEP_ALIVE__"

            data = await anyio.to_thread.run_sync(get_or_none)

            if data == "__KEEP_ALIVE__":
                yield f": keep-alive\n\n"
                continue

            if data is None:
                logger.info(f"Received shutdown signal for TradingView {key}")
                yield f"event: closed\ndata: {{\"message\": \"server shutdown\"}}\n\n"
                break

            json_data = json.dumps({"message": data})
            yield f"data: {json_data}\n\n"
    finally:
        logger.info(f"TradingView SSE stream closed for {key}")


@router.get("/get_sse_from_trading_view_to_script")
async def get_sse_from_trading_view_to_script(script_id: str):
    global tradingview_to_server_dict
    logger.debug("Received request from script for TradingView alert.")
    if script_id not in tradingview_to_server_dict:
        tradingview_to_server_dict[script_id] = queue.Queue()
    
    response = StreamingResponse(trading_view_event_stream(script_id), media_type="text/event-stream")
    response.headers["Cache-Control"] = "no-cache"
    response.headers["Connection"] = "keep-alive"
    response.headers["Content-Type"] = "text/event-stream"
    return response


class TradingViewMessage(BaseModel):
    # apikey: str
    # strategy: str
    # pricetype: str
    # product: str
    symbol: str
    action: str
    exchange: str
    quantity: int
    position_size: int

import json
@router.post("/tradingview")
def tradingview(message : TradingViewMessage):
    global symbol_to_scriptID
    global tradingview_to_server_dict
    try:
        logger.info("Received TradingView Alert:")
        dic_message = message.model_dump()
        logger.debug(dic_message)
        
        dic_message["symbol"] = convert_trading_symbol(dic_message["symbol"])
        script_id_temp = symbol_to_scriptID.get(dic_message["symbol"], None)
        
        if script_id_temp not in tradingview_to_server_dict:
            tradingview_to_server_dict[script_id_temp] = queue.Queue()
        tradingview_to_server_dict[script_id_temp].put(dic_message)
        return {"message": "Alert received successfully!"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
#     {
# "apikey": "c8dba883-bc3d-4935-92fd-d6c76584a043",
# "strategy": "Tradingview",
# "symbol": "RELIANCE",
# "action": "{{strategy.order.action}}",
# "exchange": "NSE",
# "pricetype": "MARKET",
# "product": "MIS",
# "quantity": "{{strategy.order.contracts}}",
# "position_size": "{{strategy.position_size}}"
# }
    # json_data = OrderedDict([
    #             ("apikey", "c8dba883-bc3d-4935-92fd-d6c76584a043"),  # Use actual API key
    #             ("strategy", "Tradingview"),
    #             ("symbol", "RELIANCE"),
    #             ("action", "{{strategy.order.action}}"),
    #             ("exchange", "NSE"),
    #             ("pricetype", "MARKET"),
    #             ("product", "MIS"),
    #             ("quantity", "{{strategy.order.contracts}}"),
    #             ("position_size", "{{strategy.position_size}}"),
    #         ])