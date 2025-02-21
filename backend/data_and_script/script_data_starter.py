from data_and_script.upstox_incoming_data import market_data_feed_starter
import threading
from threading import Lock
from multiprocessing import Process, Manager
from data_and_script.script2 import script_starter
from data_and_script.tv_script import tv_script_starter


import uuid
import queue
import asyncio

import time

from upstox.database.master_contract_db import  get_token_by_symbol_and_exchange, get_brsymbol



# isMarketconnected = False
# isDataFeedComing = False
lock = Lock()


def add_script(instrument, scriptArg, auth, manDic, frontend_to_server_dict, symbol):
    
    script_id, sc = None, None
    
    if scriptArg.scriptName=="Script3_tv":
        script_id = str(uuid.uuid4())
        script_id = script_id.replace("-", "")
        # script_id = "1234"

        frontend_to_server_dict[script_id]  = queue.Queue()

        sc = Process(target=tv_script_starter, args=(instrument, scriptArg, auth, manDic, script_id, symbol))
        sc.start()
        print(f"TV script with id {script_id} started")
        
        
        
    
    if scriptArg.scriptName=="Script1":
        script_id = str(uuid.uuid4())
        script_id = script_id.replace("-", "")
        # script_id = "1234"

        frontend_to_server_dict[script_id]  = queue.Queue()

        sc = Process(target=script_starter, args=(instrument, scriptArg, auth, manDic, script_id, symbol))
        sc.start()
        print(f"Script2 with id {script_id} started")
        
        
        
    return script_id, sc


async def subscribe_market(auth, instrumentkeys , manDic):
    # print(instrumentkeys)
    await market_data_feed_starter(instrumentkeys, auth, manDic)
    

def subscribe_market_starter(auth, instrumentkeys , manDic):
    asyncio.run(subscribe_market(auth, instrumentkeys , manDic))


async def subscribe_market_and_add_script(auth, scriptArg, manDic, scriptDict, frontend_to_server_dict):
    
    symbol = get_brsymbol(scriptArg.underlyingName, scriptArg.strikePrice, scriptArg.optionType, scriptArg.expiry)
    
    # symbol -> xyz, instrument -> xyz_1234
    # symbol -> x y z something, intrument -> ()
    
    
    
    
    instrumentkey= get_token_by_symbol_and_exchange(symbol, scriptArg.exchange).get('token','')
    print("symbol", symbol)
    print("instrumentkey", instrumentkey)
    
    
    # Remember to uncomment!!! the following two lines
    threading.Thread(target=subscribe_market_starter, args=(auth, [instrumentkey], manDic)).start()
    script_id, sc = add_script(instrumentkey, scriptArg, auth, manDic, frontend_to_server_dict, symbol)
    
    
    scriptDict[script_id] = sc
    
    # script_id = None
    
    return script_id, symbol


    
    
