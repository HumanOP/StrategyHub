# api/funds.py

import os
import http.client
import json
from upstox.api.order_api import get_positions
from upstox.mappings.order_data import map_order_data
import time
from logger_config import logger

def get_avl_cash(auth_token):
    try:
        start = time.time()

        conn = http.client.HTTPSConnection("api.upstox.com")
        headers = {
            'Authorization': f'Bearer {auth_token}',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        }
        conn.request("GET", "/v2/user/get-funds-and-margin", '', headers)
        res = conn.getresponse()
        data = res.read()
        margin_data = json.loads(data.decode("utf-8"))

        logger.info(f"Funds Details: {margin_data}")

        if margin_data.get('status') == 'error':
            logger.error(f"Error fetching margin data: {margin_data.get('errors')}")
            return {}

        avl_cash = margin_data['data']['equity']['available_margin']
        
        logger.info(f"Order margin data call latency: {(time.time() - start)}")
        return avl_cash
    except (Exception, KeyError) as e:
        logger.exception(f"Failed to fetch available cash: {e}")
        return None



def get_margin_data(auth_token):
    """Fetch margin data from Upstox's API using the provided auth token."""

    conn = http.client.HTTPSConnection("api.upstox.com")
    headers = {
        'Authorization': f'Bearer {auth_token}',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
    conn.request("GET", "/v2/user/get-funds-and-margin", '', headers)

    res = conn.getresponse()
    data = res.read()
    margin_data = json.loads(data.decode("utf-8"))

    logger.info(f"Funds Details: {margin_data}")


    if margin_data.get('status') == 'error':
        # Log the error or return an empty dictionary to indicate failure
        logger.error(f"Error fetching margin data: {margin_data.get('errors')}")
        return {}
    

    try:
        # Calculate the sum of available_margin and used_margin
        total_available_margin = sum([
            margin_data['data']['commodity']['available_margin'],
            margin_data['data']['equity']['available_margin']
        ])
        total_used_margin = sum([
            margin_data['data']['commodity']['used_margin'],
            margin_data['data']['equity']['used_margin']
        ])

        position_book = get_positions(auth_token)

        position_book = map_order_data(position_book)

        def sum_realised_unrealised(position_book):
            total_realised = 0
            total_unrealised = 0
            total_realised = sum(position['realised'] for position in position_book)
            total_unrealised = sum(position['unrealised'] for position in position_book)
            return total_realised, total_unrealised

        total_realised, total_unrealised = sum_realised_unrealised(position_book)


        # Construct and return the processed margin data
        processed_margin_data = {
            "availablecash": "{:.2f}".format(total_available_margin),
            "collateral": "0.00",
            "m2munrealized": "{:.2f}".format(total_unrealised),
            "m2mrealized": "{:.2f}".format(total_realised),
            "utiliseddebits": "{:.2f}".format(total_used_margin),
        }

        return processed_margin_data

    except KeyError:
        # Return an empty dictionary in case of unexpected data structure
        return {}

