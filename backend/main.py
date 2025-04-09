import uvicorn
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from data_and_script import check_uid

from upstox.database import master_contract_db
from upstox.database.master_contract_db import init_db
from upstox.database.master_contract_db import master_contract_download
from upstox.database.master_contract_db import  get_brsymbol

from routers import orders, broker_connect, run_script
from routers.run_script import init_manager
from routers.run_script import shutdown_manager_and_scripts
from routers.run_script import convert_new_trading_symbol

import threading

from sqlalchemy import Column, Integer, String, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import hashlib

from logger_config import logger


import os
import ssl
import certifi

os.environ["SSL_CERT_FILE"] = certifi.where()

import asyncio

# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     logger.info("Starting the Server")
#     init_db()
#     threading.Thread(target=master_contract_download, daemon=True).start()
#     init_manager()
#     logger.info("Startup complete, Application is live")

#     try:
#         yield
#     finally:
#         logger.info("Preparing for Shutdown")
#         from routers.run_script import shutdownEvent  # Ensure it’s imported from same instance 
#         shutdownEvent.set()
#         await asyncio.sleep(2)
#         shutdown_manager_and_scripts()
#         logger.info("Shutting down the server.")

import signal
import asyncio
import time

original_sigint_handler = signal.getsignal(signal.SIGINT)

def handle_sigint(*_):
    logger.warning("SIGINT received. Setting shutdownEvent for scripts (before FastAPI shutdown)")
    shutdown_manager_and_scripts()
    time.sleep(2)
    logger.info("Shutting down the server.")

    # ✅ Then call FastAPI/Uvicorn's original SIGINT handler
    if callable(original_sigint_handler):
        original_sigint_handler(*_)

# Install our new handler
signal.signal(signal.SIGINT, handle_sigint)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting the Server")
    init_db()
    threading.Thread(target=master_contract_download, daemon=True).start()
    init_manager()
    logger.info("Startup complete, Application is live")

    yield


app = FastAPI(debug=True, lifespan=lifespan)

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



USERS_DATABASE_URL = os.getenv('USERS_DATABASE_URL')
engine = create_engine(USERS_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return hash_password(plain_password) == hashed_password

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from pydantic import BaseModel

class LoginRequest(BaseModel):
    email: str
    password: str

@app.post("/signup")
def signup(request: LoginRequest, db: Session = Depends(get_db)):
    email = request.email
    password = request.password
    hashed_password = hash_password(password)
    user = User(email=email, hashed_password=hashed_password)
    db.add(user)
    db.commit()
    return {"message": "User created successfully"}

@app.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    email = request.email
    password = request.password
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid credentials")
    return {"message": "Login successful"}


class TvData(BaseModel):
    underlying_name: str
    exchange: str
    strike_price: float
    option_type: str
    expiry: str

@app.post("/tvjson")
def tvjson(data: TvData):
    symbol = get_brsymbol(data.underlying_name, data.strike_price, data.option_type, data.expiry)
    symbol = convert_new_trading_symbol(symbol)
    
    # instrumentkey= get_token_by_symbol_and_exchange(symbol, scriptArg.exchange).get('token','')
    response_data = {
        "symbol": symbol,
        "action": "{{strategy.order.action}}",
        "exchange": data.exchange,
        # "quantity": "{{strategy.order.contracts}}",
        # "position_size": "{{strategy.position_size}}"
    }
    
    return response_data
    
app.include_router(orders.router)
app.include_router(broker_connect.router)
app.include_router(master_contract_db.router)
app.include_router(run_script.router)
app.include_router(check_uid.router)


# if __name__ == "__main__":
#     import asyncio

#     config = uvicorn.Config(app, host="0.0.0.0", port=8000, lifespan="on")
#     server = uvicorn.Server(config)

#     try:
#         asyncio.run(server.serve())
#     except (KeyboardInterrupt, asyncio.CancelledError):
#         logger.debug("Backend closed via Ctrl+C")
#         pass
