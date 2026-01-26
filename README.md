# StrategyHub

StrategyHub is an algorithmic trading platform integrating real-time market data with a strategy execution engine. It facilitates automated trading and order management using a FastAPI backend for data processing and a React-based interface for monitoring.

## System Architecture

### Backend Engine
The core trading logic is implemented in **Python (FastAPI)**, designed for asynchronous order handling and real-time data streaming.
-   **Integration**: Direct connection to Upstox API for market data feeds and order execution.
-   **Data Persistence**: SQLite with SQLAlchemy ORM for transaction logs and user data.
-   **Security**: JWT-based authentication and secure credential management.
-   **Components**:
    -   `master_contract_download`: Automated syncing of instrument keys and contract details.
    -   `run_script`: Strategy execution manager.
    -   `broker_connect`: Interfacing layer for broker APIs.

### Frontend Interface
A responsive dashboard built with **React**, **TypeScript**, and **MUI** for real-time strategy monitoring.
-   **Visualization**: Dynamic ordering and position tracking.
-   **State Management**: Optimized for high-frequency updates using modern React patterns.

## Deployment

### Configuration

Ensure all environment variables are correctly configured. Create a `.env` file in both `backend` and `frontend` directories (use `.env.sample` as a reference).

Key configurations include:
-   `USERS_DATABASE_URL`
-   `BROKER_API_KEY`
-   `REDIRECT_URL`

### Execution

The system is designed to be run as a distributed service or a monolithic local instance. Use the provided `setup_run.bat` for typical environment initialization on Windows systems.

## Contribution

For major changes, please open an issue first to discuss what you would like to change. Ensure to update tests as appropriate.
