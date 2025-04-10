import logging
import os
from datetime import datetime

# Ensure logs directory exists
LOG_DIR = "logs"
os.makedirs(LOG_DIR, exist_ok=True)

def setup_logger(name, filename):
    """Setup a logger that logs to both a file and the console, avoiding extra empty log files."""
    logger = logging.getLogger(name)
    logger.setLevel(logging.DEBUG)

    # Prevent creating an empty log file unless logging actually happens
    log_file = os.path.join(LOG_DIR, filename)

    # Ensure handlers are not added multiple times
    if not logger.hasHandlers():
        file_handler = logging.FileHandler(log_file, delay=True)  # 🔥 `delay=True` prevents empty file creation
        file_format = logging.Formatter('%(asctime)s - %(levelname)s - %(message)s')
        file_handler.setFormatter(file_format)

        console_handler = logging.StreamHandler()
        console_format = logging.Formatter('[%(asctime)s] - %(levelname)s - %(message)s')
        console_handler.setFormatter(console_format)

        logger.addHandler(file_handler)
        logger.addHandler(console_handler)

    return logger

# Web application logger (backend.log)
logger = setup_logger("backend", "backend.log")

def get_process_logger():
    """Returns a logger for the current process using its PID, avoiding unnecessary empty log files."""
    pid = os.getpid()
    date_str = datetime.now().strftime("%Y-%m-%d")  # e.g., '2025-04-10'
    return setup_logger(f"process_{pid}", f"{pid}_{date_str}.log")
