import asyncio
from collections import deque

# Global data to store live feed data
global_ws_data = {}
# global_ws_data = {
#     "<instrument_key1>": {
#         "ltt": deque([1634067600000] * 10, maxlen=60),
#         "ltp": deque([36000.0] * 10, maxlen=60),
#         "ltq": deque([123] * 10, maxlen=60),
#     }
# }

data_lock = asyncio.Lock()

async def store_feed(packet):
    """Process and store live feed data."""
    global global_ws_data

    if packet.get("type") != "live_feed":
        return

    feeds = packet.get("feeds", {})

    async with data_lock:
        for instrument_key, feed_data in feeds.items():
            ltpc = feed_data.get("ltpc", {})

            # Initialize instrument data with deque if not present
            instrument_data = global_ws_data.setdefault( instrument_key, {key: deque(maxlen=60) for key in ['ltt', 'ltp', 'ltq']})

            for key in ['ltt', 'ltp', 'ltq']:
                if key in ltpc:
                    instrument_data[key].append(ltpc[key])
                else:
                    raise ValueError(f"Key {key} not found in ltpc, this is an edge case, make function more robust")
