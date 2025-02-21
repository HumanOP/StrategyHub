import logging
import logging.handlers
import multiprocessing

LOG_FILE = "backend.log"

class CustomAdapter(logging.LoggerAdapter):
    """Logger Adapter to inject a custom 'tag' field."""
    def process(self, msg, kwargs):
        if 'extra' not in kwargs:
            kwargs['extra'] = {}
        kwargs['extra']['tag'] = self.extra.get('tag', 'General')  # Default tag
        return msg, kwargs

def configure_logger():
    logger = logging.getLogger("backend_logger")
    logger.setLevel(logging.DEBUG)

    log_queue = multiprocessing.Queue()
    queue_handler = logging.handlers.QueueHandler(log_queue)
    logger.addHandler(queue_handler)

    # Normal file handler (fallback for single-threaded parts)
    file_handler = logging.FileHandler(LOG_FILE)
    file_format = logging.Formatter('%(asctime)s - %(levelname)s - [%(tag)s] - %(message)s')
    file_handler.setFormatter(file_format)
    logger.addHandler(file_handler)

    listener = logging.handlers.QueueListener(log_queue, file_handler)
    listener.start()

    # Wrap the logger with CustomAdapter
    adapter = CustomAdapter(logger, {'tag': 'Backend'})  # Default tag = "Backend"
    broker_logger = CustomAdapter(logger, {'tag': 'BrokerAPI'})
    tradingview_logger = CustomAdapter(logger, {'tag': 'TradingView'})

    return adapter, broker_logger, tradingview_logger, listener

logger, br_logger, tv_logger, listener = configure_logger()



# from logger_config import logger
# logger.info("Log from worker process")
# listener.stop()