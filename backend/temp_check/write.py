import csv
import time
from datetime import datetime
from queue import Queue
from threading import Thread, Lock

FILE_PATH = "data.csv"
data_queue = Queue()
latest_data = None
data_lock = Lock()

def init_file():
    """Initialize the CSV file with headers."""
    try:
        with open(FILE_PATH, 'x') as f:
            writer = csv.writer(f)
            writer.writerow(['timestamp', 'instrument', 'ltp', 'ltq'])
    except FileExistsError:
        pass

def write_to_file():
    """Write data from the queue to the file."""
    while True:
        row = data_queue.get()  # Wait for data from the queue
        try:
            with open(FILE_PATH, 'a') as f:
                writer = csv.writer(f)
                writer.writerow(row)
        except Exception as e:
            print(f"Error writing to file: {e}")
        data_queue.task_done()

def simulate_data_firing():
    """Simulate firing data multiple times per second."""
    global latest_data
    while True:
        new_data = [
            datetime.now().isoformat(),
            'NSE_FO|47433',
            round(250 + (5 * (0.5 - time.time() % 1)), 2),
            str(75 + int(time.time() % 5))
        ]
        data_queue.put(new_data)  # Add data to the queue
        time.sleep(0.1)

if __name__ == "__main__":
    init_file()
    Thread(target=write_to_file, daemon=True).start()
    simulate_data_firing()
