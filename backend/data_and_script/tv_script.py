
import datetime
import time
import json
import requests
import threading
from upstox.api.order_api import place_order_api
import traceback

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

    sse_payload = {
        "script_id": script_id,
        "type": str(update_type),
        "message": message,
        "timestamp": datetime.datetime.now().isoformat(),
        "data": data or {}
    }
    # print(sse_payload)
    try:
        response = requests.post(SSE_ENDPOINT, json=sse_payload)
        if response.status_code != 200:
            print(f"Failed to send SSE update: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Error while sending SSE update: {str(e)}")



def receive_user_sse(script_id):
    # def receive_user_sse(script_id):
    """
    Continuously listens for user commands via SSE and sets global flags accordingly.
    Handles both JSON and plain string data from the server.
    """
    global terminate_script, square_off_all
    try:
        url_with_params = f"http://localhost:8000/get_sse_from_server_to_script?script_id={script_id}"
        print(url_with_params)
        with requests.get(url_with_params, stream=True) as response:
            if response.status_code != 200:
                print(f"Failed to connect to SSE endpoint: {response.status_code}")
                return
            
            for line in response.iter_lines():
                if line:
                    print("line :",line)
                    try:
                        data_str = line.decode('utf-8').strip()
                        if data_str.startswith("data:"):
                            # data_str = data_str[5:].strip() 
                            data_str = data_str[len("data:"):].strip()
                        command = data_str
                        print(command)
                        # command = data_str[8:]
                        # {'data': {'command': 'terminate'}, 'type': '001'}
                        try:
                            
                            if command == 'terminate':
                                terminate_script = True
                                print("Received terminate command.")
                            elif command == 'squareoff':
                                square_off_all = True
                                print("Received square-off command.")
                        except json.JSONDecodeError:
                            # Handle plain string data
                            if data_str == 'terminate':
                                terminate_script = True
                                print("Received terminate command (string).")
                            elif data_str == 'squareoff':
                                square_off_all = True
                                print("Received square-off command (string).")
                            else:
                                print(f"Unrecognized string command: {data_str}")
                    except Exception as e:
                        print(f"Error processing SSE line: {e}")
    except Exception as e:
        print(f"Error in receive_user_sse: {e}")

# def receive_user_sse(script_id):
#     # def receive_user_sse(script_id):
#     """
#     Continuously listens for user commands via SSE and sets global flags accordingly.
#     Handles both JSON and plain string data from the server.
#     """
#     global terminate_script, square_off_all
#     try:
#         # Connect to the FastAPI SSE endpoint
#         url_with_params = f"http://localhost:8000/get_sse_from_server_to_script?script_id={script_id}"
        
#         with requests.get(url_with_params, stream=True) as response:
#             if response.status_code != 200:
#                 print(f"Failed to connect to SSE endpoint: {response.status_code}")
#                 return
            
#             # print("Connected to SSE endpoint.")
            
#             # Iterate through the stream
            
#             for line in response.iter_lines():
#                 # print("line is ", line)
#                 if line:
#                     try:
#                         # Decode the line and strip extra spaces
#                         data_str = line.decode('utf-8').strip()
#                         # print("data_str is ", data_str)

#                         # Check if it starts with "data:"
#                         if data_str.startswith("data:"):
#                             data_str = data_str[5:].strip()  # Remove "data:" prefix and extra spaces

#                         # print("Received data:", data_str)
#                         command = data_str[8:]
#                         # print(command)

#                         # Try parsing as JSON, fallback to plain string
#                         try:
#                             # data = json.loads(data_str)
#                             # command = data.get('command')
                            
#                             if command == 'terminate':
#                                 terminate_script = True
#                                 print("Received terminate command.")
#                             elif command == 'squareoff':
#                                 square_off_all = True
#                                 print("Received square-off command.")
#                         except json.JSONDecodeError:
#                             # Handle plain string data
#                             if data_str == 'terminate':
#                                 terminate_script = True
#                                 print("Received terminate command (string).")
#                             elif data_str == 'squareoff':
#                                 square_off_all = True
#                                 print("Received square-off command (string).")
#                             else:
#                                 print(f"Unrecognized string command: {data_str}")
#                     except Exception as e:
#                         print(f"Error processing SSE line: {e}")
#     except Exception as e:
#         print(f"Error in receive_user_sse: {e}")
        
        
        
def receive_tradingview_sse(script_id):
    global alert
    try:
        # Connect to the FastAPI SSE endpoint
        url_with_params = f"http://localhost:8000/get_sse_from_trading_view_to_script?script_id={script_id}"
        
        with requests.get(url_with_params, stream=True) as response:
            if response.status_code != 200:
                print(f"Failed to connect to SSE endpoint: {response.status_code}")
                return
            
            # print("Connected to SSE endpoint.")
            
            # Iterate through the stream
            
            for line in response.iter_lines():
                 if line:
                    decoded_line = line.decode("utf-8")
                    
                    # Check if line starts with 'data: ' (SSE format)
                    if decoded_line.startswith("data: "):
                        json_data = decoded_line[6:]  # Remove "data: " prefix
                        try:
                            parsed_data = json.loads(json_data)  # Parse JSON
                            print("Received JSON:", parsed_data)

                            alert = parsed_data["message"]
                            
                            print("Alert is ", alert)
                            # Accessing values
                            # apikey = parsed_data["apikey"]
                            # strategy = parsed_data["strategy"]
                            # symbol = parsed_data["symbol"]
                            # action = parsed_data["action"]
                            # exchange = parsed_data["exchange"]
                            # pricetype = parsed_data["pricetype"]
                            # product = parsed_data["product"]
                            # quantity = parsed_data["quantity"]
                            # position_size = parsed_data["position_size"]
                            symbol = alert["symbol"]
                            action = alert["action"]
                            exchange = alert["exchange"]

                            # Use the values in your script
                            print(f"Trading {symbol} with action {action} on {exchange} exchange")

                        except json.JSONDecodeError:
                            print("Error decoding JSON:", json_data)
                
                
                
                # print("line is ", line)
                # if line:
                #     try:
                #         # Decode the line and strip extra spaces
                #         data_str = line.decode('utf-8').strip()
                #         # print("data_str is ", data_str)

                #         # Check if it starts with "data:"
                #         if data_str.startswith("data:"):
                #             data_str = data_str[5:].strip()  # Remove "data:" prefix and extra spaces

                #         # print("Received data:", data_str)
                #         command = data_str[8:]
                #         # print(command)

                #         # Try parsing as JSON, fallback to plain string
                #         try:
                #             # data = json.loads(data_str)
                #             # command = data.get('command')
                            
                #             if command == 'terminate':
                #                 terminate_script = True
                #                 print("Received terminate command.")
                #             elif command == 'squareoff':
                #                 square_off_all = True
                #                 print("Received square-off command.")
                #         except json.JSONDecodeError:
                #             # Handle plain string data
                #             if data_str == 'terminate':
                #                 terminate_script = True
                #                 print("Received terminate command (string).")
                #             elif data_str == 'squareoff':
                #                 square_off_all = True
                #                 print("Received square-off command (string).")
                #             else:
                #                 print(f"Unrecognized string command: {data_str}")
                #     except Exception as e:
                #         print(f"Error processing SSE line: {e}")
    except Exception as e:
        print(f"Error in receive trading view: {e}")

# ==============================
# HELPER FUNCTIONS
# ==============================
def get_latest_prices(instrument, dataDict):
    """
    Fetch the latest prices for the given instrument.
    """
    data = dataDict.get(instrument)
    if not data:
        return None
    return data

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
    print("Square off order payload: ", order_payload)
    _, response, _ = place_order_api(order_payload, auth_token)
    if response['status'] == 'success':
        print(f"Trade squared off successfully. Order ID: {trade['order_id']}")

# ==============================
# STRATEGY LOGIC
# ==============================
def run_strategy_session(instrument, exchange, sl_points, tp_points, increment_for_trail, trail_take_profit_by, trail_stoploss_by, sqoff_end_time, triger_interval, max_pyramiding, auth_token, script_id, dataDict, symbol):
    global terminate_script, square_off_all, alert
    last_trigger_time = time.time()
    latest_price = None
    realised_pnl = 0
    open_trades = []  # Track open trades

    try:
        while True:
            if terminate_script:                    # Handle termination
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                    if trade['action'] == "BUY":
                        realised_pnl += (latest_price - trade['entry_price']) * trade['quantity']
                    elif trade['action'] == "SELL":
                        realised_pnl += (trade['entry_price'] - latest_price) * trade['quantity']
                open_trades.clear()
                square_off_all = False
                print("All positions squared off since terminating script.")
                send_sse_update( 3, "All positions squared off by user and script terminated by user.", script_id)
                print("Script terminated by user.")
                break

            if square_off_all:                      # Handle square-off command
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                    if trade['action'] == "BUY":
                        realised_pnl += (latest_price - trade['entry_price']) * trade['quantity']
                    elif trade['action'] == "SELL":
                        realised_pnl += (trade['entry_price'] - latest_price) * trade['quantity']
                open_trades.clear()
                square_off_all = False
                send_sse_update( 2, "All positions squared off by user.", script_id)
                print("All positions squared off by user.")

            current_time = datetime.datetime.now().time()
            if current_time >= sqoff_end_time:      # Square-off at the end time
                for trade in open_trades:
                    square_off_trade(trade, auth_token)
                    if trade['action'] == "BUY":
                        realised_pnl += (latest_price - trade['entry_price']) * trade['quantity']
                    elif trade['action'] == "SELL":
                        realised_pnl += (trade['entry_price'] - latest_price) * trade['quantity']
                open_trades.clear()
                send_sse_update( 3, "Script terminated at square-off time.",script_id, {"open_trades": len(open_trades)})
                print("Square-off time reached. All open trades squared off.")
                break
            
            # Status update for dashboard
            open_qty = sum([trade['quantity'] for trade in open_trades]) if open_trades not in [None, []] else 0
            sl = sum([trade['sl']*trade['quantity'] for trade in open_trades])/open_qty if open_qty else None
            tp = sum([trade['tp']*trade['quantity'] for trade in open_trades])/open_qty if open_qty else None
            unrealised_pnl = sum([(latest_price - trade['entry_price'])*trade['quantity'] for trade in open_trades]) if open_qty else 0
            temp_pnl = realised_pnl + unrealised_pnl
            send_sse_update( 1, "Regular script status update.",script_id, {
                "latest_price": latest_price,
                "sl": sl,
                "tp": tp,
                "open_trades": open_qty,
                "pnl": temp_pnl,
            })
            
            
            
            
            # alert = get_tv_alert(symbol,exchange) # Get tv alerts
                # {  # Alert payload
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
                
                
                
                 
        
            recent_prices = get_latest_prices(instrument, dataDict)
            if not recent_prices:
                time.sleep(1)
                continue
            recent_prices = list(dict.fromkeys(recent_prices.get("ltp")))
            if len(recent_prices) < 5:
                time.sleep(1)
                continue                                # Wait for more data points
            latest_price = recent_prices[-1]
            recent_prices = recent_prices[-5:]
            
            current_timestamp = time.time()
            if alert:
                if current_timestamp - last_trigger_time >= triger_interval or len(open_trades) < max_pyramiding:
                    pricetype = "MARKET"
                    product = "INTRADAY"
                    order_payload = {                                       
                        "symbol": alert["symbol"],
                        "action": alert['action'],
                        "exchange": alert['exchange'],
                        "quantity": alert['quantity'],
                        "pricetype": pricetype,
                        "product": product
                    }
                    
                    _, response, order_id = place_order_api(order_payload, auth_token)
                    print(response['status']) 
                    print(response)
                    if response['status'] == 'success':
                        open_trades.append({
                            "symbol": alert["symbol"],
                            "action": alert['action'],
                            "exchange": alert['exchange'],
                            "quantity": alert['quantity'],
                            "pricetype": pricetype,
                            "product": product,
                            "order_id": order_id,
                            "entry_price": latest_price,
                            "sl": latest_price - sl_points,
                            "tp": latest_price + tp_points
                        })
                        last_trigger_time = time.time()  # Update last trigger time
                        print(f"Order placed at {latest_price}, \nOrder ID: {order_id}, \nDetails: {order_payload}")
                    
                    
                    alert = None    

            # Manage open trades
            for trade in list(open_trades):
                condition = None
                if trade['action'] == "BUY":
                    if increment_for_trail not in [None, 0]:
                        if latest_price - trade.get('best_price', trade['entry_price']) >= increment_for_trail:
                            trade['best_price'] = latest_price
                            trade['sl'] = trade['sl'] + trail_stoploss_by if trail_stoploss_by not in [None, 0] and trail_stoploss_by <= increment_for_trail else trade['sl']
                            trade['tp'] = trade['tp'] + trail_take_profit_by if trail_take_profit_by not in [None, 0] and trail_take_profit_by <= increment_for_trail else trade['tp']
                    
                    if latest_price <= trade['sl']:
                        condition = "Stop Loss"
                    elif latest_price >= trade['tp']:
                        condition = "Target Profit"
                        
                elif trade['action'] == "SELL":
                    if increment_for_trail not in [None, 0]:
                        if trade.get('best_price', trade['entry_price']) - latest_price >= increment_for_trail:
                            trade['best_price'] = latest_price
                            trade['sl'] = trade['sl'] - trail_stoploss_by if trail_stoploss_by not in [None, 0] and trail_stoploss_by <= increment_for_trail else trade['sl']
                            trade['tp'] = trade['tp'] - trail_take_profit_by if trail_take_profit_by not in [None, 0] and trail_take_profit_by <= increment_for_trail else trade['tp']
                            
                    if latest_price >= trade['sl']:
                        condition = "Stop Loss"
                    elif latest_price <= trade['tp']:
                        condition = "Target Profit"
                    
                if condition:
                    print(f"{condition} hit. Squaring off trade.")
                    square_off_trade(trade, auth_token)
                    if trade['action'] == "BUY":
                        realised_pnl += (latest_price - trade['entry_price']) * trade['quantity']
                    elif trade['action'] == "SELL":
                        realised_pnl += (trade['entry_price'] - latest_price) * trade['quantity']
                    open_trades.remove(trade)
    
            time.sleep(1)                      # Delay to match the 1-second interval
            
    except Exception as e:
        full_traceback = traceback.format_exc()
        print(full_traceback)
        
        send_sse_update( 4, "An error occurred in the script.", script_id, {"error": str(e)})
        print(f"Error in strategy execution: {str(e)}")
        

def tv_script_starter(instrument, scriptArg, authtoken, dataDict, script_id, symbol):
    time.sleep(5) 

    INSTRUMENT = instrument         # "<INSTRUMENT_KEY>" Replace with the desired instrument
    SYMBOL = symbol                 # "<SYMBOL>" Replace with the desired instrument
    AUTH_TOKEN = authtoken          # "<AUTH_TOKEN>" Replace with the desired authentication token
    EXCHANGE = scriptArg.exchange   # "<EXCHANGE>" Replace with the desired exchange (e.g., NSE/BSE)  
    SL_POINTS = scriptArg.sl        # 0.50 Stop Loss points
    TP_POINTS = scriptArg.tp        # 1.0 Target Profit points
    INCREMENT_FOR_TRAIL = scriptArg.incrementInProfitForTrail   # 0.25 | None Increment in profit for trailing SL
    TRAIL_TAKE_PROFIT_BY = scriptArg.trailTakeProfitBy          # 0.10 | None Trailing Take Profit points
    TRAIL_STOPLOSS_BY = scriptArg.trailStopLossBy               # 0.10 | None Trailing Stop Loss points
    SQOFF_END_TIME = datetime.datetime.strptime(scriptArg.sqoffEndTime, "%H:%M").time()
    TRIGGER_INTERVAL = 5            # Seconds of delay between each trigger
    MAX_PYRAMIDING = 4              # Maximum number of open trades allowed at a time

    # TrailStopLossBy and TrailTakeProfitBy should be less than IncrementInProfitForTrail or else after a time trailingSL or trailingTP will become greater than trading price
    # TrailStopLossBy, TrailTakeProfitBy and IncrementInProfitForTrail >= 0
    user_sse_thread = threading.Thread(target=receive_user_sse, args=(str(script_id),), daemon=True)
    user_sse_thread.start()
    
    tradingview_sse_thread = threading.Thread(target=receive_tradingview_sse, args=(str(script_id),), daemon=True)
    tradingview_sse_thread.start()

    run_strategy_session(INSTRUMENT, EXCHANGE, SL_POINTS, TP_POINTS, INCREMENT_FOR_TRAIL, TRAIL_TAKE_PROFIT_BY, TRAIL_STOPLOSS_BY, SQOFF_END_TIME, TRIGGER_INTERVAL, MAX_PYRAMIDING, AUTH_TOKEN, script_id, dataDict, SYMBOL)
    

# ==============================
# Display objects as in contract note... "Status/Monitoring Dataframe"
#  - Enable/Disable
#  - Instrument name (Index + Option + CE/PE)
#  - Properties bucket (SL/TP/etc) (can be shown when hover to instrument name)
#  - Quantity
#  - Current_price
#  - Connection Status (Active/InActive) (Connected to broker and webhook)... actually not needed and this will be deduced if account status is coming or not
#  - Position Status (Active/ Inactive) (Trading or not)... can simply be deduced if sse type 1 is coming or not
#  - PnL
#  - Panic stop (Square off + disconnect)... or terminate script
#  - SqOff (Square off current position but still be connected for future trades)... or only square off and not terminate
#  - Delete button to remove the row if inactive
