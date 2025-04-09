import React, {useContext} from 'react'
import TradingDashboard from '../components/trading_dashboard/TradingDashboard'
import ThemedTooltip from '../components/trading_dashboard/Tooltip';
import { fetchMarginData, fetchOptionForms } from '../services/apiService';
import { useEffect, useState } from 'react';
import { ThemeContext } from '../context/ThemeContext';


function DashboardPage() {
    const [marginData, setMarginData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setOptionFormsTableData] = useState(null);

    const authToken = sessionStorage.getItem("authToken")

    const { theme } = useContext(ThemeContext);

    // const backgroundColor = theme === 'dark' ? '#121212' : '#ffffff';
    // const textColor = theme === 'dark' ? '#ffffff' : '#000000';

    const backgroundColor = theme === 'dark' ? '#1a1a2e' : '#ffffff';
    const textColor = theme === 'dark' ? '#e0e0e0' : '#1a1a1a';

    const containerStyles = {
        backgroundColor,
        color: textColor,
        minHeight: '100vh',
        padding: '20px',
    };
    
    const tableStyles = {
        width: '100%',
        borderCollapse: 'collapse',
        backgroundColor: backgroundColor,
        color: textColor,
    };
    
    const thStyles = {
        padding: '12px',
        textAlign: 'left',
        backgroundColor: theme === 'dark' ? '#2d2d44' : '#f4f4f4',
        color: textColor,
        borderBottom: theme === 'dark' ? '1px solid #444' : '2px solid #ccc',
    };
    
    const tdStyles = {
        padding: '10px',
        borderBottom: theme === 'dark' ? '1px solid #333' : '1px solid #ccc',
        textAlign: 'left',
    };

    const [isHovered, setIsSquareOffHovered] = useState(false);
    const [isTerminateHovered, setIsTerminateHovered] = useState(false);

    const squareOffButtonStyles = {
        padding: '6px 12px',
        cursor: 'pointer',
        backgroundColor: isHovered
            ? theme === 'dark' ? '#c9a500' : '#f0b800'
            : theme === 'dark' ? '#b38f00' : '#e0a800',
        color: '#ffffff',
        border: 'none',
        borderRadius: '4px',
        transition: 'background-color 0.3s',
    };
    
    const terminateButtonStyles = {
        padding: '6px 12px',
        cursor: 'pointer',
        backgroundColor: isTerminateHovered
            ? theme === 'dark' ? '#f44336' : '#c82333'
            : theme === 'dark' ? '#c62828' : '#dc3545',
        color: '#ffffff',
        border: 'none',
        borderRadius: '4px',
        transition: 'background-color 0.3s',
    };
    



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


    // useEffect(() => {
    //     const loadOptionForms = async () => {
    //         try {
    //             const tabledata = await fetchOptionForms();
    //             setOptionFormsTableData(prevData => {
    //                 return JSON.stringify(prevData) === JSON.stringify(tabledata) ? prevData : tabledata;
    //             });
    //             console.log("table", tabledata);
    //             console.log("check1");
    //         } catch (err) {
    //             console.log(err);
    //             console.log("check2");
    //         }
    //     };
    
    //     loadOptionForms();
    // }, []);
    


    const handleApiCall = async (script_id, actionType) => {
        try {
            const payload = {
                key: script_id,
                data: actionType, // Dynamic action type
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
        const eventSource = new EventSource("http://localhost:8000/send_sse_to_frontend_from_server");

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

    const eventData = Object.values(events);
    const [mergedData, setMergedData] = useState([]);


    useEffect(() => {
        if (!formData || !eventData) return;
    
        const merged = formData.map((formItem) => {
            const eventItem = eventData.find((e) => e.script_id === formItem.scriptID) || {};
            return {
                ...formItem,
                type: eventItem.type || "N/A",
                message: eventItem.message || "N/A",
                open_trades: eventItem.data?.open_trades || "N/A",
                latest_price: eventItem.data?.latest_price || "N/A",
                recent_prices: eventItem.data?.recent_prices || [],
                timestamp: eventItem.timestamp || "N/A",
                PnL: eventItem.data?.PnL || "N/A",
                SL: eventItem.data?.SL || "N/A",
                TP: eventItem.data?.TP || "N/A",
            };
        });
    
        // Only update state if merged data is actually different
        setMergedData((prevMerged) =>
            JSON.stringify(prevMerged) === JSON.stringify(merged) ? prevMerged : merged
        );
    
    }, [formData, eventData]);
    

    if (loading && authToken) {
        return <div>Loading...</div>;
    }

    if (error && authToken) {
        return <div>Error: {error}</div>;
    }

    const formatExpiry = (expiryStr) => {
        if (!expiryStr) return "N/A";
        const date = new Date(expiryStr);
        const day = String(date.getDate()).padStart(2, '0');
        const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        const year = String(date.getFullYear());
        return `${day} ${month} ${year}`; // Ex: 03 JAN 2025
    };

    const getOptionTypeLabel = (optionType) => {
        if (optionType === 'CE') return 'CALL';
        if (optionType === 'PE') return 'PUT';
        return optionType || 'N/A';
    };

    const formatLabel = (key) => {
        return key
            .replace(/([A-Z])/g, " $1")     // insert space before capital letters
            .replace(/^./, (str) => str.toUpperCase()); // capitalize first letter
    };

    return (
        <div style={containerStyles}>
            <TradingDashboard marginData={marginData} />
            <div>
                <table style={tableStyles}>
                    <thead>
                        <tr>
                            <th style={thStyles}>Script ID</th>
                            <th style={thStyles}>Enable/Disable</th>
                            <th style={thStyles}>Underlying Name</th>
                            <th style={thStyles}>Open Trades</th>
                            <th style={thStyles}>Latest Price</th>
                            <th style={thStyles}>Status</th>
                            <th style={thStyles}>Square Off</th>
                            <th style={thStyles}>Terminate</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mergedData.map((row, index) => (
                            <tr key={index}>
                                <td style={tdStyles}>
                                    <ThemedTooltip
                                        tooltip={`Type: ${row.type}, Message: ${row.message}`}
                                    >
                                        {row.scriptID || 'N/A'}
                                    </ThemedTooltip>
                                </td>
                                <td style={tdStyles}>
                                    <input 
                                        type="checkbox" 
                                        onChange={() => handleApiCall(row.scriptID, 'toggle')} 
                                    />
                                </td>
                                <td style={tdStyles}>
                                    <ThemedTooltip
                                        tooltip={
                                            [
                                            ['sl', 'SL'],
                                            ['tp', 'TP'],
                                            ['incrementInProfitForTrail'],
                                            ['gridTopLevel'],
                                            ['gridBottomLevel'],
                                            ['gridInterval'],
                                            ['trailTakeProfitBy'],
                                            ['trailStopLossBy'],
                                            ['sqoffEndTime', 'SqOff Time']
                                            ].map(([key, label]) => row[key] && `${label || formatLabel(key)}: ${row[key]}`).filter(Boolean).join('\n')}                                
                                    >
                                        {`${row.underlyingName} ${formatExpiry(row.expiry)} ${row.strikePrice} ${getOptionTypeLabel(row.optionType)}` || 'N/A'}
                                    </ThemedTooltip>
                                </td>
                                <td style={tdStyles}>{row.open_trades}</td>
                                <td style={tdStyles}>
                                    <ThemedTooltip
                                        tooltip={
                                            [
                                            row.recent_prices?.length > 0 && `Recent Prices: ${row.recent_prices.join(', ')}`,
                                            row.timestamp && `Timestamp: ${row.timestamp.split('.')[0].replace('T', ' ')}`,
                                            row.PnL && `PnL: ${row.PnL}`,
                                            row.SL && `SL: ${row.SL}`,
                                            row.TP && `TP: ${row.TP}`
                                            ].filter(Boolean).join('\n')}                                
                                    >
                                        {row.latest_price}
                                    </ThemedTooltip>
                                </td>
                                <td style={{ ...tdStyles, color: row.type !=='1' ? 'red' : 'green' }}>
                                    {row.type !== '1' ? 'Inactive' : 'Active'}
                                </td>
                                <td style={tdStyles}>
                                    <button
                                        onClick={() => handleApiCall(row.scriptID, 'square_off')}
                                        onMouseEnter={() => setIsSquareOffHovered(true)}
                                        onMouseLeave={() => setIsSquareOffHovered(false)}
                                        style={squareOffButtonStyles}
                                        disabled={!row.scriptID}
                                    >
                                        Square Off
                                    </button>
                                </td>
                                <td style={tdStyles}>
                                    <button
                                        onClick={() => handleApiCall(row.scriptID, 'terminate')}
                                        onMouseEnter={() => setIsTerminateHovered(true)}
                                        onMouseLeave={() => setIsTerminateHovered(false)}
                                        style={terminateButtonStyles}
                                        disabled={!row.scriptID}
                                    >
                                        Terminate
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div >
    )
}

export default DashboardPage
