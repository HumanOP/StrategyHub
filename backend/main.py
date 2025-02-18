import uvicorn
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from data_and_script import check_uid

from routers import orders, broker_connect, run_script

from upstox.database import master_contract_db

from upstox.database.master_contract_db import init_db
from routers.run_script import init_manager

from routers.run_script import shutdown_manager_and_scripts


from upstox.database.master_contract_db import master_contract_download


from market_data.write_market_data import start_init

from multiprocessing import Process, Manager

import threading




from sqlalchemy import Column, Integer, String, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import hashlib

def write_hello_world_to_file(file_path: str):
    with open(file_path, 'w') as file:
        file.write("Hello, World!")



@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Starting the server...")
    init_db()
    ### remember to uncomment this !!!!!!!
    threading.Thread(target=master_contract_download).start()

    
    init_manager()

    
    yield
    

    shutdown_manager_and_scripts()
    print(". . . . .  shutting down")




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



DATABASE_URL = "sqlite:///./users.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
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











app.include_router(orders.router)
app.include_router(broker_connect.router)
app.include_router(master_contract_db.router)
app.include_router(run_script.router)


## to be removed
app.include_router(check_uid.router)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
