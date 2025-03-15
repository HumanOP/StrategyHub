import datetime
import time
import json
import requests
import threading
from upstox.api.order_api import place_order_api

from logger_config import logger

# ==============================
# USER INPUT PARAMETERS
# ==============================
SSE_ENDPOINT = "http://localhost:8000/get_sse_from_script_to_server"  # SSE endpoint URL for status updates
USER_SSE_URL = "http://localhost:8000/get_sse_from_server_to_script"  # User SSE URL to receive commands

# ==============================
# GLOBAL CONTROL VARIABLES
# ==============================
terminate_script = False  # Flag to terminate the script and square off all positions
square_off_all = False    # Flag to square off all positions

# ==============================
# SEND SSE UPDATE
# ==============================
def send_sse_update(update_type, message, script_id, data=None):
    """
    Send an SSE update to the specified endpoint.
    :param update_type: Type of update
        001 : status_update
        002 : squared off
        003 : terminated and squared off
        004 : error
    :param message: A descriptive message for the update.
    :param data: Additional data to include in the payload.
    """
    # logger.debug("sending SSEUpdate",script_id)
    sse_payload = {
        "script_id": script_id,
        "type": str(update_type),
        "message": message,
        "timestamp": datetime.datetime.now().isoformat(),
        "data": data or {}
    }
    # logger.debug(f"Sending SSE update: {sse_payload}")
    try:
        response = requests.post(SSE_ENDPOINT, json=sse_payload)
        if response.status_code != 200:
            logger.error(f"Failed to send SSE update: {response.status_code} - {response.text}")
    except Exception as e:
        logger.error(f"Error while sending SSE update: {str(e)}")


def receive_user_sse(script_id):
    # def receive_user_sse(script_id):
    """
    Continuously listens for user commands via SSE and sets global flags accordingly.
    Handles both JSON and plain string data from the server.
    """
    global terminate_script, square_off_all
    try:
        url_with_params = f"http://localhost:8000/get_sse_from_server_to_script?script_id={script_id}"
        logger.debug(url_with_params)
        with requests.get(url_with_params, stream=True) as response:
            if response.status_code != 200:
                logger.error(f"Failed to connect to SSE endpoint: {response.status_code}")
                return
            
            for line in response.iter_lines():
                if line:
                    logger.info(f"Received SSE line: {line}")
                    try:
                        data_str = line.decode('utf-8').strip()
                        if data_str.startswith("data:"):
                            # data_str = data_str[5:].strip() 
                            data_str = data_str[len("data:"):].strip()
                        command = data_str
                        logger.debug(command)
                        # command = data_str[8:]
                        # {'data': {'command': 'terminate'}, 'type': '001'}
                        try:
                            
                            if command == 'terminate':
                                terminate_script = True
                                logger.info("Received terminate command.")
                            elif command == 'squareoff':
                                square_off_all = True
                                logger.info("Received square-off command.")
                        except json.JSONDecodeError:
                            # Handle plain string data
                            if data_str == 'terminate':
                                terminate_script = True
                                logger.info("Received terminate command (string).")
                            elif data_str == 'squareoff':
                                square_off_all = True
                                logger.info("Received square-off command (string).")
                            else:
                                logger.error(f"Unrecognized string command: {data_str}")
                    except Exception as e:
                        logger.error(f"Error processing SSE line: {e}")
    except Exception as e:
        logger.error(f"Error in receive_user_sse: {e}")

# ==============================
# HELPER FUNCTIONS
# ==============================
def generate_grid_levels(top_level, bottom_level, interval):
    levels = []
    if(interval <= 0):
        return levels
    current_level = top_level
    while current_level >= bottom_level:
        levels.append(round(current_level, 2))
        current_level -= interval
    return levels

def square_off_trade(trade, auth_token):
    """
    Square off a trade by placing a sell order.
    """
    rev_action = {"BUY": "SELL", "SELL": "BUY"}.get(trade['action'])
    order_payload = {
        "symbol": trade['symbol'],
        "action": rev_action,
        "exchange": trade['exchange'],
        "quantity": trade['quantity'],
        "pricetype": trade['pricetype'],
        "product": trade['product']
    }
    logger.info("Square off order payload: ", order_payload)
    _, response, _ = place_order_api(order_payload, auth_token)
    if response['status'] == 'success':
        logger.info(f"Trade squared off successfully. Order ID: {trade['order_id']}")
    else:
        logger.error(f"Error while squaring off trade: {response}")

import traceback

# ==============================
# STRATEGY LOGIC
# ==============================
def run_strategy_session(instrument, exchange, grid_top_level, grid_bottom_level, grid_interval, qty, sl_points, tp_points, sqoff_end_time, triger_interval, max_pyramiding, auth_token, script_id, dataDict, symbol):
    global terminate_script, square_off_all
    LAST_TRIGGER_TIME = time.time()
    grid_levels = generate_grid_levels(grid_top_level, grid_bottom_level, grid_interval)
    open_trades = []  # Track open trades
    logger.info(script_id," script started.")
    logger.info(f"Generated Grid Levels: {grid_levels}")

    try:
        while True:
            logger.info(script_id," script running")
            
            if terminate_script:                    # Handle termination
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                open_trades.clear()
                square_off_all = False
                logger.info("All positions squared off since terminating script.")
                send_sse_update( 3, "All positions squared off by user and script terminated by user.", script_id)
                logger.info("Script terminated by user.")
                break

            if square_off_all:                      # Handle square-off command
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                open_trades.clear()
                square_off_all = False
                send_sse_update( 2, "All positions squared off by user.", script_id)
                logger.info("All positions squared off by user.")

            current_time = datetime.datetime.now().time()
            if current_time >= sqoff_end_time:      # Square-off at the end time
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                open_trades.clear()
                send_sse_update( 3, "Script terminated at square-off time.", script_id, {"open_trades": len(open_trades)})
                logger.info("Square-off time reached. All open trades squared off.")
                break
            
            

            recent_prices = dataDict.get(instrument)
            logger.debug(recent_prices)
            logger.debug(instrument)
            if not recent_prices:
                time.sleep(1)
                send_sse_update( 0, "No incoming data.",script_id)
                logger.error("No incoming data in script: ", script_id)
                continue

            recent_prices = list(recent_prices.get("ltp"))

            if len(recent_prices) < 5:
                time.sleep(1)
                send_sse_update( 0, "Not enough data.",script_id)
                logger.error("Not enough data so waiting for more data in script: ", script_id)
                continue
            latest_price = recent_prices[-1]
            recent_prices = recent_prices[-5:]
            
            
            # print("sending sse update agar ye nahi aa rha to dikkat hai ")
            # Status update for dashboard
            send_sse_update( 1, "Regular script status update.", script_id, {
                "latest_price": latest_price,
                "grid_levels": grid_levels,
                "open_trades": sum([trade['quantity'] for trade in open_trades]),
                "recent_prices": recent_prices
            })


            current_timestamp = time.time()
            for level in grid_levels:
                if (current_timestamp - LAST_TRIGGER_TIME >= triger_interval) and (len(open_trades) < max_pyramiding):
                    if min(recent_prices) <= level <= max(recent_prices):
                        # Check for crossover
                        action = "BUY"
                        pricetype = "MARKET"
                        product = "INTRADAY"
                        order_payload = {                                       # Place a buy order
                            "symbol": symbol, #initially instrument
                            "action": action,
                            "exchange": exchange,
                            "quantity": qty,
                            "pricetype": pricetype,
                            "product": product
                        }
                        
                        _, response, order_id = place_order_api(order_payload, auth_token)
                        logger.info(response['status']) 
                        logger.debug(response)
                        if response['status'] == 'success':
                            open_trades.append({
                                "symbol": symbol,
                                "action": action,
                                "exchange": exchange,
                                "quantity": qty,
                                "pricetype": pricetype,
                                "product": product,
                                "order_id": order_id,
                                "entry_price": latest_price,
                                "sl": latest_price - sl_points,
                                "tp": latest_price + tp_points
                            })
                            LAST_TRIGGER_TIME = time.time()  # Update last trigger time
                            logger.info(f"Buy order placed at {latest_price}, Order ID: {order_id}")

            # Manage open trades
            for trade in list(open_trades):
                condition = None
                if trade['action'] == "BUY":
                    if latest_price <= trade['sl']:
                        condition = "Stop Loss"
                    elif latest_price >= trade['tp']:
                        condition = "Take Profit"
                elif trade['action'] == "SELL":
                    if latest_price >= trade['sl']:
                        condition = "Stop Loss"
                    elif latest_price <= trade['tp']:
                        condition = "Take Profit"
                    
                if condition:
                    logger.info(f"{condition} hit. Squaring off trade.")
                    square_off_trade(trade, auth_token)
                    open_trades.remove(trade)
                    
            time.sleep(1)                      # Delay to match the 1-second interval
    
    except Exception as e:
        full_traceback = traceback.format_exc()
        logger.error(full_traceback)
        send_sse_update( 4, "An error occurred in the script.",script_id, {"error": str(e)})
        logger.error(f"Error in strategy execution: {str(e)}")
        



def script_starter(instrument, scriptArg, authtoken, dataDict, script_id, symbol):
    logger.info(script_id, " script initiating...")
    time.sleep(3)
    
    INSTRUMENT = instrument
    SYMBOL = symbol
    AUTH_TOKEN = authtoken
    EXCHANGE = scriptArg.exchange
    GRID_TOP_LEVEL = scriptArg.gridTopLevel
    GRID_BOTTOM_LEVEL = scriptArg.gridBottomLevel
    GRID_INTERVAL = scriptArg.gridInterval
    QTY = scriptArg.quantity
    SL_POINTS = scriptArg.sl
    TP_POINTS = scriptArg.tp
    SQOFF_END_TIME = datetime.datetime.strptime(scriptArg.sqoffEndTime, "%H:%M").time()
    
    
    TRIGGER_INTERVAL = 5  
    MAX_PYRAMIDING = 4     
    

    user_sse_thread = threading.Thread(target=receive_user_sse, args=(str(script_id),), daemon=True)
    user_sse_thread.start()

    logger.info(script_id, " script's user sse thread started")

    # Start the strategy session
    run_strategy_session(INSTRUMENT, EXCHANGE, GRID_TOP_LEVEL, GRID_BOTTOM_LEVEL, GRID_INTERVAL, QTY, SL_POINTS, TP_POINTS, SQOFF_END_TIME, TRIGGER_INTERVAL, MAX_PYRAMIDING, AUTH_TOKEN, script_id, dataDict, SYMBOL)
