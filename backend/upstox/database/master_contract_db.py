#database/master_contract_db.py

import os
import pandas as pd
import requests
import gzip
import shutil

from sqlalchemy import create_engine, Column, Integer, String, Float , Sequence, Index
from sqlalchemy.orm import scoped_session, sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import select

import datetime



from dotenv import load_dotenv
# from extensions import socketio  # Import SocketIO
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

router = APIRouter()
load_dotenv()

DATABASE_URL = os.getenv('DATABASE_URL')  # Replace with your database path
engine = create_engine(DATABASE_URL)
db_session = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))
Base = declarative_base()
Base.query = db_session.query_property()

class SymToken(Base):
    __tablename__ = 'symtoken'
    id = Column(Integer, Sequence('symtoken_id_seq'), primary_key=True)
    symbol = Column(String, nullable=False, index=True)  # Single column index
    brsymbol = Column(String, nullable=False, index=True)  # Single column index
    name = Column(String)
    exchange = Column(String, index=True)  # Include this column in a composite index
    brexchange = Column(String, index=True)  
    token = Column(String, index=True)  # Indexed for performance
    expiry = Column(String)
    strike = Column(Float)
    lotsize = Column(Integer)
    instrumenttype = Column(String)
    tick_size = Column(Float)

    # Define a composite index on symbol and exchange columns
    __table_args__ = (
        Index('idx_symbol_exchange', 'symbol', 'exchange'),
        Index('idx_symbol_name', 'symbol', 'name'),
        Index('idx_brsymbol_exchange', 'brsymbol', 'exchange'),
    )

def init_db():
    print("Initializing Master Contract DB")
    Base.metadata.create_all(bind=engine)

def delete_symtoken_table():
    print("Deleting Symtoken Table")
    SymToken.query.delete()
    db_session.commit()

def copy_from_dataframe(df):
    print("Performing Bulk Insert")
    # Convert DataFrame to a list of dictionaries
    data_dict = df.to_dict(orient='records')

    # Retrieve existing tokens to filter them out from the insert
    existing_tokens = {result.token for result in db_session.query(SymToken.token).all()}

    # Filter out data_dict entries with tokens that already exist
    filtered_data_dict = [row for row in data_dict if row['token'] not in existing_tokens]

    # Insert in bulk the filtered records
    try:
        if filtered_data_dict:  # Proceed only if there's anything to insert
            db_session.bulk_insert_mappings(SymToken, filtered_data_dict)
            db_session.commit()
            print(f"Bulk insert completed successfully with {len(filtered_data_dict)} new records.")
        else:
            print("No new records to insert.")
    except Exception as e:
        print(f"Error during bulk insert: {e}")
        db_session.rollback()


def download_and_unzip_upstox_data(url, input_path, output_path):
    """
    Downloads the compressed JSON from Upstox, unzips it, and saves it to the specified path.
    """
    print("Downloading Upstox Master Contract")
    response = requests.get(url, timeout=10)  # timeout after 10 seconds
    with open(input_path, 'wb') as f:
        f.write(response.content)
    print("Decompressing the CSV file")
    with gzip.open(input_path, 'rb') as f_in:
        with open(output_path, 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
            # Read the CSV file into a DataFrame
            df = pd.read_csv(output_path)
            
            # Convert the DataFrame to a JSON file inside an array
            json_output_path = output_path.replace('.csv', '.json')
            df.to_json(json_output_path, orient='records')
            
            # Update the output_path to point to the new JSON file
            output_path = json_output_path


# def reformat_symbol(row):
#     symbol = row['symbol']
#     instrument_type = row['instrumenttype']
    
#     if instrument_type == 'FUT':
#         # For FUT, remove the spaces and append 'FUT' at the end
#         parts = symbol.split(' ')
#         if len(parts) == 5:  # Make sure the symbol has the correct format
#             symbol = parts[0] + parts[2] + parts[3] + parts[4] + parts[1]
#     elif instrument_type in ['CE', 'PE']:
#         # For CE/PE, rearrange the parts and remove spaces
#         parts = symbol.split(' ')
#         if len(parts) == 6:  # Make sure the symbol has the correct format
#             symbol = parts[0] + parts[3] + parts[4] + parts[5] + parts[1] + parts[2]
#     else:
#         symbol = symbol  # No change for other instrument types

#     return symbol


def process_upstox_json(path):
    """
    Processes the Upstox JSON file to fit the existing database schema and performs exchange name mapping.
    """
    print("Processing Upstox Data")
    df = pd.read_json(path)

    #return df

    # Assume your JSON structure requires some transformations to match your schema
    # For the sake of this example, let's assume 'df' now represents your transformed DataFrame
    # Map exchange names
    exchange_map = {
        "NSE_EQ": "NSE",
        "NSE_FO": "NFO",
        "NCD_FO": "CDS",
        "NSE_INDEX": "NSE_INDEX",
        "BSE_INDEX": "BSE_INDEX",
        "BSE_EQ": "BSE",
        "BSE_FO": "BFO",
        "BCD_FO": "BCD",
        "MCX_FO": "MCX"

    }
    segment_copy = df['exchange'].copy() 
    df['exchange'] = df['exchange'].map(exchange_map) 
    # df['expiry'] = pd.to_datetime(df['expiry'], unit='ms').dt.strftime('%d-%b-%y').str.upper() # abhi kar raha hai dk
    df['expiry'] = pd.to_datetime(df['expiry']).dt.strftime('%d-%b-%y').str.upper()
    
    df['option_type'] = df['option_type'].replace('FF', 'FUT')


    df = df[['instrument_key', 'tradingsymbol', 'name', 'expiry', 
                       'strike', 'lot_size', 'option_type', 'exchange', 
                       'tick_size']].rename(columns={
    'instrument_key': 'token',
    'tradingsymbol': 'symbol',
    'name': 'name',
    'expiry': 'expiry',
    'strike': 'strike',
    'lot_size': 'lotsize',
    'option_type': 'instrumenttype',
    'exchange': 'exchange',
    'tick_size': 'tick_size'
    })

    df['brsymbol'] =  df['symbol']
    # df['symbol'] = df.apply(reformat_symbol, axis=1)
    df['brexchange'] = segment_copy
    
    return df


    

def delete_upstox_temp_data(input_path, output_path):
    try:
        # Check if the file exists
        if os.path.exists(input_path) and os.path.exists(output_path):
            # Delete the file
            os.remove(input_path)
            os.remove(output_path)
            print(f"The temporary file {input_path} and  {output_path} has been deleted.")
        else:
            print(f"The temporary file {input_path} and  {output_path} does not exist.")
    except Exception as e:
        print(f"An error occurred while deleting the file: {e}")
    


# @router.post("/master_contract_download")
def master_contract_download():
    print("Downloading Master Contract")
    # url = 'https://assets.upstox.com/market-quote/instruments/exchange/complete.json.gz'
    url = 'https://assets.upstox.com/market-quote/instruments/exchange/complete.csv.gz'
    input_path = 'tmp/temp_upstox.json.gz'
    output_path = 'tmp/upstox.json'
    try:
        download_and_unzip_upstox_data(url, input_path, output_path)
        token_df = process_upstox_json(output_path)
        delete_upstox_temp_data(input_path, output_path)
        #token_df['token'] = pd.to_numeric(token_df['token'], errors='coerce').fillna(-1).astype(int)
        
        #token_df = token_df.drop_duplicates(subset='symbol', keep='first')


        delete_symtoken_table()  # Consider the implications of this action
        copy_from_dataframe(token_df)
        return JSONResponse(content={"status": "success", "message": "Successfully downloaded and updated the database."})

    
    except Exception as e:
        print(str(e))
        raise HTTPException(status_code=500, detail=str(e))





def get_brsymbol(underlying_name: str, strike_price: int, option_type: str, expiry: str) -> str:

    result = db_session.query(SymToken.brsymbol).filter(
        SymToken.name == underlying_name,
        SymToken.strike == strike_price,
        SymToken.expiry == pd.to_datetime(expiry).strftime('%d-%b-%y').upper(),
        SymToken.instrumenttype == option_type).first()
    # print("result : ", result)
    return result.brsymbol
    # if result:
    #     return {"brsymbol": result.brsymbol}
    # else:
    #     return {"message": "No matching brsymbol found"}


# @router.get("/lolbhai")
def format_symbol(underlying_name: str, strike_price: int, option_type: str, expiry: str) -> str:
    expiry_date = datetime.datetime.strptime(expiry, "%Y-%m-%d")
    formatted_expiry = expiry_date.strftime("%d %b %y").upper()
    return f"{underlying_name.upper()} {strike_price} {option_type.upper()} {formatted_expiry}"

    

def search_symbols(symbol, exchange):
    return SymToken.query.filter(SymToken.symbol.like(f'%{symbol}%'), SymToken.exchange == exchange).all()

# @router.get("/get_token")
def get_token_by_symbol_and_exchange(symbol: str, exchange: str):
    # Query the SymToken table for the given symbol and exchange
    result = db_session.query(SymToken.token).filter(
        SymToken.brsymbol == symbol,
        SymToken.brexchange == exchange
    ).first()
    # print(result)
    # Check if a result is found and return the token
    if result:
        return {"token": result.token}
    else:
        return {"message": "No matching token found"}


# @router.get("/first_row")
# def get_first_row():
#         # Query the first row of the SymToken table
#     result = db_session.query(SymToken).first()
#     if result:
#         return result.__dict__
#     else:
#         raise HTTPException(status_code=404, detail="No data found")
    
    
# @router.get("/first_100_rows")
# def get_first_100_rows():
#     # Query the first 100 rows of the SymToken table
#     results = db_session.query(SymToken).limit(100).all()
#     if results:
#         return [result.__dict__ for result in results]
#     else:
#         raise HTTPException(status_code=404, detail="No data found")
    
# @router.get("/get_row_by_token")
# def get_row_by_token(token: str):
#     # Query the SymToken table for the given token
#     result = db_session.query(SymToken).filter(SymToken.token == token).first()
#     if result:
#         return result.__dict__
#     else:
#         raise HTTPException(status_code=404, detail="No data found for the given token")