import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import orders, broker_connect
from upstox.database import master_contract_db
from upstox.database.master_contract_db import init_db

from pydantic import BaseModel
from typing import Optional

from market_data.write_market_data import start_init


app = FastAPI(debug=True)

origins = [
    "http://localhost:3000",  # Frontend origin
]

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(orders.router)
app.include_router(broker_connect.router)
app.include_router(master_contract_db.router)







############################################################
class FormData(BaseModel):
    underlyingName: str
    exchange: str
    strikePrice: int
    optionType: str
    expiry: str
    quantity: int
    sl: float
    trailSlStep: Optional[float] = None
    trailSl: Optional[float] = None
    tp: Optional[float] = None
    trailTpStep: Optional[float] = None
    trailTp: Optional[float] = None




@app.post("/submit_option_form")
async def submit_form(data: FormData):
    
    # Extract variables from the form data
    underlying_name = data.underlyingName
    exchange = data.exchange
    strike_price = data.strikePrice
    option_type = data.optionType
    expiry = data.expiry
    
    start_init((underlying_name, exchange, strike_price, option_type, expiry))
    
    
    # quantity = data.quantity
    # sl = data.sl
    # trail_sl_step = data.trailSlStep
    # trail_sl = data.trailSl
    # tp = data.tp
    # trail_tp_step = data.trailTpStep
    # trail_tp = data.trailTp

    # Print the received data
    # print("Form Data Received:")
    # print(f"Underlying Name: {underlying_name}")
    # print(f"Exchange: {exchange}")
    # print(f"Strike Price: {strike_price}")
    # print(f"Option Type: {option_type}")
    # print(f"Expiry: {expiry}")
    # print(f"Quantity: {quantity}")
    # print(f"SL: {sl}")
    # print(f"Trail SL Step: {trail_sl_step}")
    # print(f"Trail SL: {trail_sl}")
    # print(f"TP: {tp}")
    # print(f"Trail TP Step: {trail_tp_step}")
    # print(f"Trail TP: {trail_tp}")

    # Return a success message
    return {"message": "Form submitted successfully!", "data": data}
############################################################






init_db()


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
