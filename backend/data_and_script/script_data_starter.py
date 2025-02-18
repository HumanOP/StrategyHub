from data_and_script.upstox_incoming_data import market_data_feed_starter
import threading
from threading import Lock
from multiprocessing import Process, Manager
from data_and_script.script2 import script_starter
import uuid
import queue
import asyncio

import time

from upstox.database.master_contract_db import  get_token_by_symbol_and_exchange, get_brsymbol



# isMarketconnected = False
# isDataFeedComing = False
lock = Lock()


def add_script(instrument, scriptArg, auth, manDic, frontend_to_server_dict, symbol):
    script_id = str(uuid.uuid4())
    script_id = script_id.replace("-", "")
    # script_id = "1234"

    frontend_to_server_dict[script_id]  = queue.Queue()

    sc = Process(target=script_starter, args=(instrument, scriptArg, auth, manDic, script_id, symbol))
    sc.start()
    print(f"Script2 with id {script_id} started")
    return script_id, sc


async def subscribe_market(auth, instrumentkeys , manDic):
    print(instrumentkeys)
    await market_data_feed_starter(instrumentkeys, auth, manDic)
    

def subscribe_market_starter(auth, instrumentkeys , manDic):
    asyncio.run(subscribe_market(auth, instrumentkeys , manDic))


async def subscribe_market_and_add_script(auth, scriptArg, manDic, scriptDict, frontend_to_server_dict):
    
    symbol = get_brsymbol(scriptArg.underlyingName, scriptArg.strikePrice, scriptArg.optionType, scriptArg.expiry)
    
    instrumentkey= get_token_by_symbol_and_exchange(symbol, scriptArg.exchange).get('token','')
    
    threading.Thread(target=subscribe_market_starter, args=(auth, [instrumentkey], manDic)).start()

    # threading.Thread(target=add_script_and_update_dict, args=(instrumentkey , scriptArg, auth, manDic, scriptDict, frontend_to_server_dict, symbol)).start()
    script_id, sc = add_script(instrumentkey, scriptArg, auth, manDic, frontend_to_server_dict, symbol)
    scriptDict[script_id] = sc
    return script_id


    
    
    
