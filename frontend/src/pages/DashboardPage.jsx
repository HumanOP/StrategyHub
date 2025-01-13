import React from 'react'
import TradingDashboard from '../components/trading_dashboard/TradingDashboard'
import { fetchMarginData, fetchOptionForms } from '../services/apiService';
import { useEffect, useState } from 'react';


function DashboardPage() {
    const [marginData, setMarginData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tableData, setOptionFormsTableData] = useState(null);

    const authToken = sessionStorage.getItem("authToken")


    useEffect(() => {
        const loadPositions = async () => {
            try {
                setLoading(true);

                const data = await fetchMarginData();
                console.log("data", data);  
                // const data = {
                //     availablecash: 100000,
                //     collateral: 50000,
                //     m2munrealized: 25000,
                //     m2mrealized: 25000,
                //     marginutilized: 10000,
                //     utiliseddebits: 90000
                // };


                // setMarginData(data); // Adjust based on your API structure
                setMarginData(data.margin_data); // Adjust based on your API structure
            } catch (err) {
                setError('Failed to fetch holdings');
            } finally {
                setLoading(false);
            }
        };

        loadPositions();
    }, []);

    useEffect(() => {
        const loadOptionForms = async () => {
            try {
                const tabledata = await fetchOptionForms();
                setOptionFormsTableData(tabledata);
                console.log("table", tabledata);
                console.log("check1")
            } catch (err) {
                console.log(err);
                console.log("check2")
            }
        };

        loadOptionForms();
    }, []);


    const handleApiCall = async (script_id) => {
        try {
            // scriptName = "1234"
            const payload = {
                key: script_id, // Use the script name as the key
                data: "terminate", // The action data
            };
            console.log("payload", payload);
            
            const response = await fetch("http://localhost:8000/send_event_to_server_from_frontend", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (response.status === 200) {
                const result = await response.json();
                console.log("API Response:", result);
                alert("Action performed successfully!");
            } else {
                console.error("Failed to send event. Status code:", response.status);
                alert(`Failed to perform action. Status code: ${response.status}`);
            }
        } catch (err) {
            console.error("Error performing action:", err);
            alert("An error occurred while performing the action.");
        }
    };




    const [events, setEvents] = useState({});

    useEffect(() => {
        // Create a connection to the SSE endpoint
        const eventSource = new EventSource("http://localhost:8000/lolbhai_abhi_ke_lie");

        // Listen for incoming SSE messages
        eventSource.onmessage = (event) => {
            // Parse the event data
            const newEvent = JSON.parse(event.data);

            // Update or add the event based on the script_id
            setEvents((prevEvents) => {
                // Clone the previous events to avoid direct mutation
                const updatedEvents = { ...prevEvents };

                // Update the event for the specific script_id
                updatedEvents[newEvent.script_id] = newEvent;

                return updatedEvents;
            });

            // Optionally log the event for debugging purposes
            // console.log("newEvent", newEvent);
        };

        // Handle errors from the SSE connection
        eventSource.onerror = () => {
            console.error("SSE connection failed. Reconnecting...");
            eventSource.close();
        };

        // Cleanup when the component unmounts
        return () => {
            eventSource.close();
        };
    }, []);

    const eventList = Object.values(events);


    //   const [events, setEvents] = useState({});

    //   useEffect(() => {
    //     // Create a connection to the SSE endpoint
    //     const eventSource = new EventSource("http://localhost:8000/lolbhai_abhi_ke_lie");

    //     // Listen for incoming SSE messages
    //     eventSource.onmessage = (event) => {
    //       // Parse the event data
    //       const newEvent = JSON.parse(event.data);

    //       // Update or add the event based on the script_id
    //       setEvents((prevEvents) => {
    //         // Clone the previous events to avoid direct mutation
    //         const updatedEvents = { ...prevEvents };

    //         // Update the event for the specific script_id
    //         updatedEvents[newEvent.script_id] = newEvent;

    //         return updatedEvents;
    //       });

    //       // Optionally log the event for debugging purposes
    //       console.log("newEvent", newEvent);
    //     };

    //     // Handle errors from the SSE connection
    //     eventSource.onerror = () => {
    //       console.error("SSE connection failed. Reconnecting...");
    //       eventSource.close();
    //     };

    //     // Cleanup when the component unmounts
    //     return () => {
    //       eventSource.close();
    //     };
    //   }, []);


    if (loading && authToken) {
        return <div>Loading...</div>;
    }

    if (error && authToken) {
        return <div>Error: {error}</div>;
    }







    return (
        <div>
            <TradingDashboard marginData={marginData} />



            <div style={{ padding: "20px" }}>
                <h2>Option Forms Table</h2>
                <table border="1" style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            {tableData && tableData.length > 0 &&
                                Object.keys(tableData[0]).map((key) => <th key={key}>{key}</th>)}
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tableData && tableData.map((row, index) => (
                            <tr key={index}>
                                {Object.values(row).map((value, idx) => (
                                    <td key={idx}>{value}</td>
                                ))}
                                <td>
                                    <button
                                        onClick={() => handleApiCall(row.scriptID)}
                                        style={{ padding: "5px 10px", cursor: "pointer" }}
                                    >
                                        Perform Action
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>



            <div>
                <h1>Event Updates</h1>

                {/* Table to display the events */}
                <table>
                    <thead>
                        <tr>
                            <th>Script ID</th>
                            <th>Type</th>
                            <th>Message</th>
                            <th>Timestamp</th>
                            <th>Latest Price</th>
                            <th>Open Trades</th>
                            <th>Recent Prices</th>
                        </tr>
                    </thead>
                    <tbody>
                        {eventList.map((event) => (
                            <tr key={event.script_id}>
                                <td>{event.script_id}</td>
                                <td>{event.type}</td>
                                <td>{event.message}</td>
                                <td>{event.timestamp}</td>
                                <td>{event.data.latest_price}</td> {/* Displaying the latest_price */}
                                <td>{event.data.open_trades}</td>   {/* Displaying the open_trades */}
                                <td>
                                    {/* Displaying the recent_prices as a comma-separated list */}
                                    {event.data.recent_prices ? event.data.recent_prices.join(", ") : "N/A"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 
            <div>
                <h1>Event Updates</h1>
            <table>
                <thead>
                    <tr>
                        <th>Script ID</th>
                        <th>Type</th>
                        <th>Message</th>
                        <th>Timestamp</th>
                        <th>Data</th>
                    </tr>
                </thead>
                <tbody>
                    {eventList.map((event, index) => (
                        <tr key={event.script_id}>
                            <td>{event.script_id}</td>
                            <td>{event.type}</td>
                            <td>{event.message}</td>
                            <td>{event.timestamp}</td>
                            <td>
                                <pre>{JSON.stringify(event.data, null, 2)}</pre>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div> */}



            {/* <div>
                <h1>Event Updates</h1>
                <ul>
                    {events.map((event, index) => (
                        <li key={index}>
                            <strong>Script Id:</strong> {event.script_id} <br />
                            <strong>Type:</strong> {event.type} <br />
                            <strong>Message:</strong> {event.message} <br />
                            <strong>Timestamp:</strong> {event.timestamp} <br />
                            <strong>Data:</strong>
                            <pre>{JSON.stringify(event.data, null, 2)}</pre>
                        </li>
                    ))}
                </ul>
            </div>
 */}

            {/* <div>
                <h3>Latest Price: {events.latest_price}</h3>
                <h3>Open Trades: {events.open_trades}</h3>
                <h3>Grid Levels:</h3>
                <ul>
                    {events && events.grid_levels.map((level, index) => (
                        <li key={index}>{level}</li>
                    ))}
                </ul>
                <h3>Recent Prices:</h3>
                <ul>
                    {events && events.recent_prices.map((price, index) => (
                        <li key={index}>{price}</li>
                    ))}
                </ul>
            </div> */}


            {/* <div style={{ padding: "20px" }}>
                <h2>Real-Time Events</h2>
                <ul>
                    {events.map((event, index) => (
                        <li key={index}>
                            <strong>Key:</strong> {event.key}, <strong>Data:</strong> {event.data}
                        </li>
                    ))}
                </ul>
            </div>
 */}

        </div >
    )
}

export default DashboardPage
