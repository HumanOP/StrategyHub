from datetime import datetime
from upstox.database.master_contract_db import get_token_by_symbol_and_exchange


def start_init(data):
    # print(data)
    symbol, exchange, strike, instrument_type, expiry = data
    expiry_date = datetime.strptime(expiry, "%Y-%m-%d")

    formatted_expiry = expiry_date.strftime("%d %b %y").upper()

    new_symbol = f"{symbol} {strike} {instrument_type} {formatted_expiry}"
    token = get_token_by_symbol_and_exchange(new_symbol, exchange)
    token = token.get('token', None)
    
    print(type(token))
    
    
    
    file = open(f'stock_data/{token}.txt', 'a')
    file.write("This will add this line\n")
    file.close()
    
    print ("check")