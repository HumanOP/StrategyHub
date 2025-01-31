import uvicorn
from fastapi import FastAPI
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

app.include_router(orders.router)
app.include_router(broker_connect.router)
app.include_router(master_contract_db.router)
app.include_router(run_script.router)


## to be removed
app.include_router(check_uid.router)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
