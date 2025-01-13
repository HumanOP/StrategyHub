import pandas as pd
from datetime import datetime, timedelta
from portalocker import Lock

FILE_PATH = "data.csv"
LAST_READ_ROW = 0

def read_new_data():
    """Read new rows added to the CSV file."""
    global LAST_READ_ROW

    with Lock(FILE_PATH, 'r') as f:
        df = pd.read_csv(f)

    if LAST_READ_ROW < len(df):
        new_data = df.iloc[LAST_READ_ROW:]  # Get only new rows
        LAST_READ_ROW = len(df)  # Update last read index
        return new_data
    return pd.DataFrame()

def get_latest_n_seconds_data(seconds, data):
    """Filter data for the last `n` seconds."""
    if 'timestamp' not in data.columns:
        raise ValueError("The 'timestamp' column is missing in the data.")

    now = datetime.now()
    start_time = now - timedelta(seconds=seconds)

    # Ensure timestamp column is datetime
    data['timestamp'] = pd.to_datetime(data['timestamp'], errors='coerce')
    return data[data['timestamp'] >= start_time]

if __name__ == "__main__":
    while True:
        new_data = read_new_data()
        if not new_data.empty:
            try:
                latest_data = get_latest_n_seconds_data(5, new_data)
                print(latest_data)
            except ValueError as e:
                print(e)
        # else:
            # print("No new data available.")
