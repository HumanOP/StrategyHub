from fastapi import APIRouter
from upstox.api.auth_api import authenticate_broker

router = APIRouter(tags=["Broker Connect"])

@router.get("/broker_connect")
def broker_connect(code,brokerSecret, brokerApiKey):
    return authenticate_broker(code, brokerSecret, brokerApiKey)