from fastapi import APIRouter, HTTPException
from upstox.api.order_api import get_order_book, get_holdings, get_positions, get_trade_book
from upstox.mappings.order_data import calculate_portfolio_statistics, transform_holdings_data, map_portfolio_data, map_order_data, calculate_order_statistics,transform_order_data, map_trade_data, transform_tradebook_data, map_position_data, transform_positions_data
from upstox.api.funds import get_margin_data 
from collections import OrderedDict

router = APIRouter(tags=["Order Data"])


@router.get("/orderbook")
def orderbook(authtoken):
    order_data = get_order_book(authtoken)
    order_data = map_order_data(order_data)
    order_stats = calculate_order_statistics(order_data)
    order_data = transform_order_data(order_data)
    return {"orders": order_data, "order_stats": order_stats}
    

@router.get("/holdings")   
def holdings(authtoken):
    holdings_data = get_holdings(authtoken)
    holdings_data = map_portfolio_data(holdings_data)
    portfolio_stats = calculate_portfolio_statistics(holdings_data)
    holdings_data = transform_holdings_data(holdings_data)
    return {"holdings": holdings_data, "portfolio_stats": portfolio_stats}
      

@router.get("/positions")
def positions(authtoken):
    positions_data = get_positions(authtoken)
    positions_data = map_position_data(positions_data)
    positions_data = transform_positions_data(positions_data)
    return {"positions": positions_data}

@router.get("/tradebook")
def tradebook(authtoken):
    tradebook_data = get_trade_book(authtoken)
    tradebook_data = map_trade_data(tradebook_data)
    tradebook_data = transform_tradebook_data(tradebook_data)
    return {"tradebook": tradebook_data}
    


@router.get("/get_margin_data")
def margin_data(authtoken):
    return {"margin_data": get_margin_data(authtoken)}

from pydantic import BaseModel
class TradingViewMessage(BaseModel):
    apikey: str
    strategy: str
    symbol: str
    action: str
    exchange: str
    pricetype: str
    product: str
    quantity: int
    position_size: int

import json
@router.post("/tradingview")
def tradingview(message : TradingViewMessage):
    
    try:
        # Print the received message
        print("Received TradingView Alert:")
        print(json.dumps(message.dict(), indent=4))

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