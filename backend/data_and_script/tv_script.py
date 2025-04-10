import datetime
import time
import json
import requests
import threading
from upstox.api.order_api import place_order_api
from upstox.api.funds import get_avl_cash
import traceback
import os

from logger_config import get_process_logger
logger = get_process_logger()
SCRIPT_ID = str(os.getpid())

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
alert = None
# ==============================
# SEND SSE UPDATE
# ==============================
def send_sse_update(update_type, message, SCRIPT_ID, data=None):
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
    sse_payload = {
        "script_id": SCRIPT_ID,
        "type": str(update_type),
        "message": message,
        "timestamp": datetime.datetime.now().isoformat(),
        "data": data or {}
    }

    try:
        response = requests.post(SSE_ENDPOINT, json=sse_payload, timeout=1)
        if response.status_code != 200:
            logger.warning(f"[{SCRIPT_ID}] SSE failed: {response.status_code} - {response.text}")
    except (requests.exceptions.Timeout,
            requests.exceptions.ConnectionError,
            requests.exceptions.RequestException) as e:
        logger.warning(f"[{SCRIPT_ID}] SSE skipped due to server shutdown or timeout: {e}")
    except (KeyboardInterrupt) as e:
        logger.warning(f"[{SCRIPT_ID}] SSE skipped due to KeyboardInterrupt: {e}")
    except Exception as e:
        logger.error(f"[{SCRIPT_ID}] Unhandled error in SSE send: {e}")



def receive_user_sse(SCRIPT_ID):
    """
    Continuously listens for user commands via SSE and sets global flags accordingly.
    Expects SSE-formatted messages like: data: terminate\n\n
    """
    global terminate_script, square_off_all

    try:
        url_with_params = f"http://localhost:8000/get_sse_from_server_to_script?script_id={SCRIPT_ID}"
        logger.info(f"Connecting to SSE: {url_with_params}")

        with requests.get(url_with_params, stream=True) as response:
            if response.status_code != 200:
                logger.error(f"Failed to connect to SSE endpoint: {response.status_code}")
                return

            for line in response.iter_lines():
                if line:
                    try:
                        decoded_line = line.decode("utf-8").strip()
                        logger.debug(f"Received raw SSE line: {decoded_line}")

                        if decoded_line.startswith("data:"):
                            command = decoded_line[len("data:"):].strip()

                            if command == "terminate":
                                terminate_script = True
                                logger.info("Received terminate command.")
                            elif command == "square_off":
                                square_off_all = True
                                logger.info("Received square-off command.")
                            else:
                                logger.warning(f"Unrecognized command: {command}")

                    except Exception as e:
                        logger.error(f"Error decoding SSE line: {e}")

    except Exception as e:
        logger.error(f"Error in receive_user_sse: {e}")

        
def receive_tradingview_sse(SCRIPT_ID):
    global alert

    try:
        url_with_params = f"http://localhost:8000/get_sse_from_trading_view_to_script?script_id={SCRIPT_ID}"
        logger.info(f"Connecting to TradingView SSE: {url_with_params}")

        with requests.get(url_with_params, stream=True) as response:
            if response.status_code != 200:
                logger.error(f"Failed to connect to SSE endpoint: {response.status_code}")
                return

            for line in response.iter_lines():
                if line:
                    try:
                        decoded_line = line.decode("utf-8").strip()
                        logger.debug(f"Received line: {decoded_line}")

                        # SSE lines start with "data: "
                        if decoded_line.startswith("data: "):
                            json_data = decoded_line[6:].strip()

                            try:
                                parsed_data = json.loads(json_data)
                                logger.info(f"Received TradingView alert: {parsed_data}")

                                alert = parsed_data  # Entire parsed dict is useful
                                logger.debug(f"Updated alert: {alert}")

                            except json.JSONDecodeError:
                                logger.error(f"Invalid JSON from TradingView SSE: {json_data}")

                    except Exception as e:
                        logger.error(f"Error processing TradingView SSE line: {e}")

    except Exception as e:
        logger.error(f"Error in receive_tradingview_sse: {e}")

# ==============================
# HELPER FUNCTIONS
# ==============================
def square_off_trade(trade, condition, auth_token):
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
        "product": trade['product'],
        "tag": condition
    }
    logger.info(f"Square off order payload: {order_payload}")
    _, response, _ = place_order_api(order_payload, auth_token)
    if response['status'] == 'success':
        logger.info(f"\nTrade squared off successfully. \nDetails: {trade}")
    else:
        logger.error(f"Error while squaring off trade: {response}")

# ==============================
# STRATEGY LOGIC
# ==============================
def run_strategy_session(instrument, exchange, quantity, sl_points, tp_points, increment_for_trail, trail_take_profit_by, trail_stoploss_by, sqoff_end_time, triger_interval, max_pyramiding, auth_token, dataDict, symbol):
    global terminate_script, square_off_all, alert
    last_trigger_time = time.time()
    latest_price = None
    realised_pnl = 0
    open_trades = []  # Track open trades

    try:
        while True:
            if terminate_script:                    # Handle termination
                condition = "Terminated"
                for trade in open_trades:
                    square_off_trade(trade, condition, auth_token)
                    realised_pnl += {"BUY": 1, "SELL": -1}.get(trade['action']) * trade['quantity'] * (latest_price - trade['entry_price'])
                open_trades.clear()
                square_off_all = False
                logger.info("All positions squared off since terminating script.")
                send_sse_update( 3, "All positions squared off by user and script terminated by user.", SCRIPT_ID)
                logger.info("Script terminated by user.")
                break

            if square_off_all:                      # Handle square-off command
                condition = "Sqoff_all"
                for trade in open_trades:
                    square_off_trade(trade, condition, auth_token)
                    realised_pnl += {"BUY": 1, "SELL": -1}.get(trade['action']) * trade['quantity'] * (latest_price - trade['entry_price'])
                open_trades.clear()
                square_off_all = False
                send_sse_update( 2, "All positions squared off by user.", SCRIPT_ID)
                logger.info("All positions squared off by user.")

            current_time = datetime.datetime.now().time()
            if current_time >= sqoff_end_time:      # Square-off at the end time
                condition = "Sqoff_end_time"
                for trade in open_trades:
                    square_off_trade(trade, condition, auth_token)
                    realised_pnl += {"BUY": 1, "SELL": -1}.get(trade['action']) * trade['quantity'] * (latest_price - trade['entry_price'])
                open_trades.clear()
                send_sse_update( 3, "Script terminated at square-off time.",SCRIPT_ID, {"open_trades": len(open_trades)})
                logger.info("Square-off time reached. All open trades squared off.")
                break
        
            recent_prices = dataDict.get(instrument)
            if not recent_prices:
                try:
                    time.sleep(1)
                except (KeyboardInterrupt, BrokenPipeError, EOFError, OSError) as e:
                    logger.warning(f"Graceful exit interrupted: {e}")
                    continue
                send_sse_update( 0, "No incoming data.", SCRIPT_ID)
                logger.error(f"No incoming data in script: {SCRIPT_ID}")
                continue

            recent_prices = list(recent_prices.get("ltp"))

            if len(recent_prices) < 5:
                try:
                    time.sleep(1)
                except (KeyboardInterrupt, BrokenPipeError, EOFError, OSError) as e:
                    logger.warning(f"Graceful exit interrupted: {e}")
                    continue
                send_sse_update( 0, "Not enough data.",SCRIPT_ID)
                logger.error(f"Not enough data so waiting for more data in script: {SCRIPT_ID}")
                continue
            latest_price = recent_prices[-1]
            recent_prices = recent_prices[-5:]
            logger.debug(f"{recent_prices}")

            # Check for trade triggers
            current_timestamp = time.time()
            if alert:
                alert["action"] = alert["action"].upper()
                if not (alert["action"] == 'BUY'):
                    alert = None
                    logger.error(f"Action in alert is {alert["action"]} so can't take trades.")
                    continue
                if current_timestamp - last_trigger_time >= triger_interval and len(open_trades) < max_pyramiding:
                    pricetype = "MARKET"
                    product = "MIS"
                    order_payload = {                                       
                        "symbol": alert["symbol"],
                        "action": alert['action'],
                        "exchange": alert['exchange'],
                        "quantity": quantity,
                        "pricetype": pricetype,
                        "product": product,
                        "tag": "TV_entry"
                    }

                    avl_cash = get_avl_cash(auth_token)
                    if (quantity * latest_price >= avl_cash):       # Only for buy trades.
                        alert = None
                        logger.error(f"Cash is not available to fire the order. Available Cash: {avl_cash}")
                        continue
                    
                    _, response, order_ids = place_order_api(order_payload, auth_token)
                    logger.info(f"{response['status']}") 
                    logger.debug(f"{response}")
                    if response['status'] == 'success':
                        open_trades.append({
                            "symbol": alert["symbol"],
                            "action": alert['action'],
                            "exchange": alert['exchange'],
                            "quantity": quantity,
                            "pricetype": pricetype,
                            "product": product,
                            "order_ids": order_ids,
                            "entry_price": latest_price,
                            "sl": latest_price - sl_points,
                            "tp": latest_price + tp_points
                        })
                        last_trigger_time = time.time()  # Update last trigger time
                        logger.info(f"\nOrder placed at {latest_price}, \nOrder IDs: {order_ids}, \nDetails: {order_payload}")
                    
                    alert = None    

            # Manage open trades
            for trade in list(open_trades):
                condition = None

                if trade['action'] == "BUY":            # First check for exit then increment
                    if latest_price <= trade['sl']:
                        condition = "SL_hit"
                    elif latest_price >= trade['tp']:
                        condition = "TP_hit"
                
                    if (increment_for_trail not in [None, 0]) and not condition:
                        if latest_price - trade.get('best_price', trade['entry_price']) >= increment_for_trail:
                            trade['best_price'] = latest_price
                            trade['sl'] += trail_stoploss_by if trail_stoploss_by not in [None, 0] and trail_stoploss_by <= increment_for_trail else 0
                            trade['tp'] += trail_take_profit_by if trail_take_profit_by not in [None, 0] and trail_take_profit_by <= increment_for_trail else 0
                    

                elif trade['action'] == "SELL":
                    if latest_price >= trade['sl']:
                        condition = "SL_hit"
                    elif latest_price <= trade['tp']:
                        condition = "TP_hit"

                    if (increment_for_trail not in [None, 0]) and not condition:
                        if trade.get('best_price', trade['entry_price']) - latest_price >= increment_for_trail:
                            trade['best_price'] = latest_price
                            trade['sl'] -= trail_stoploss_by if trail_stoploss_by not in [None, 0] and trail_stoploss_by <= increment_for_trail else 0
                            trade['tp'] -= trail_take_profit_by if trail_take_profit_by not in [None, 0] and trail_take_profit_by <= increment_for_trail else 0
                            
                    
                if condition:
                    logger.info(f"{condition} so squaring off trade.")
                    square_off_trade(trade, condition, auth_token)
                    realised_pnl += {"BUY": 1, "SELL": -1}.get(trade['action']) * trade['quantity'] * (latest_price - trade['entry_price'])
                    open_trades.remove(trade)
                    
            
            # Status update for dashboard
            open_qty = sum([trade['quantity'] for trade in open_trades]) if open_trades not in [None, []] else 0
            sl = sum([trade['sl']*trade['quantity'] for trade in open_trades])/open_qty if open_qty else None
            tp = sum([trade['tp']*trade['quantity'] for trade in open_trades])/open_qty if open_qty else None
            unrealised_pnl = sum([(latest_price - trade['entry_price'])*trade['quantity'] for trade in open_trades]) if open_qty else 0
            pnl = realised_pnl + unrealised_pnl
            send_sse_update( 1, "Regular script status update.",SCRIPT_ID, {
                "latest_price": latest_price,
                "open_trades": open_qty,
                "PnL": pnl,
                "SL": sl,
                "TP": tp,
            })
    
            try:
                time.sleep(1)
            except (KeyboardInterrupt, BrokenPipeError, EOFError, OSError) as e:
                logger.warning(f"Graceful exit interrupted: {e}")
                continue                  
            
    except Exception as e:
        full_traceback = traceback.format_exc()
        logger.error(f"{full_traceback}")
        
        send_sse_update( 4, "An error occurred in the script.", SCRIPT_ID, {"error": str(e)})
        logger.error(f"Error in strategy execution: {str(e)}")
        

def tv_script_starter(instrument, scriptArg, authtoken, dataDict, symbol):
    logger.info(f"{SCRIPT_ID} script initiating...")
    try:
        time.sleep(5)
    except (KeyboardInterrupt, BrokenPipeError, EOFError, OSError) as e:
        logger.warning(f"Graceful exit interrupted: {e}")
        return

    INSTRUMENT = instrument         # "<INSTRUMENT_KEY>" Replace with the desired instrument
    SYMBOL = symbol                 # "<SYMBOL>" Replace with the desired instrument
    AUTH_TOKEN = authtoken          # "<AUTH_TOKEN>" Replace with the desired authentication token
    EXCHANGE = scriptArg.exchange   # "<EXCHANGE>" Replace with the desired exchange (e.g., NSE/BSE)  
    QUANTITY = scriptArg.quantity   # quantity (75 for nifty)
    SL_POINTS = scriptArg.sl        # 0.50 Stop Loss points
    TP_POINTS = scriptArg.tp        # 1.0 Target Profit points
    INCREMENT_FOR_TRAIL = scriptArg.incrementInProfitForTrail   # 0.25 | None Increment in profit for trailing SL
    TRAIL_TAKE_PROFIT_BY = scriptArg.trailTakeProfitBy          # 0.10 | None Trailing Take Profit points
    TRAIL_STOPLOSS_BY = scriptArg.trailStopLossBy               # 0.10 | None Trailing Stop Loss points
    SQOFF_END_TIME = datetime.datetime.strptime(scriptArg.sqoffEndTime, "%H:%M").time()
    TRIGGER_INTERVAL = scriptArg.triggerInterval                # Seconds of delay between each trigger
    MAX_PYRAMIDING = scriptArg.maxPyramiding                    # Maximum number of open trades allowed at a time

    # TrailStopLossBy and TrailTakeProfitBy should be less than IncrementInProfitForTrail or else after a time trailingSL or trailingTP will become greater than trading price
    # TrailStopLossBy, TrailTakeProfitBy and IncrementInProfitForTrail >= 0
    user_sse_thread = threading.Thread(target=receive_user_sse, args=(str(SCRIPT_ID),), daemon=True)
    user_sse_thread.start()
    logger.info(f"{SCRIPT_ID} script's user sse thread started")
    
    tradingview_sse_thread = threading.Thread(target=receive_tradingview_sse, args=(str(SCRIPT_ID),), daemon=True)
    tradingview_sse_thread.start()
    logger.info(f"{SCRIPT_ID} script's tradingview sse thread started")

    run_strategy_session(INSTRUMENT, EXCHANGE, QUANTITY, SL_POINTS, TP_POINTS, INCREMENT_FOR_TRAIL, TRAIL_TAKE_PROFIT_BY, TRAIL_STOPLOSS_BY, SQOFF_END_TIME, TRIGGER_INTERVAL, MAX_PYRAMIDING, AUTH_TOKEN, dataDict, SYMBOL)