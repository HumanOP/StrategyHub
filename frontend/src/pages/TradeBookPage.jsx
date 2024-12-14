import React from 'react'
import TradeBook from '../components/tradebook/TradeBook'
import { fetchTradeBook } from '../services/apiService';
import { useEffect, useState } from 'react';


function TradeBookPage() {

    const [tradebookData, setTradebookData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadPositions = async () => {
            try {
                setLoading(true);
                const data = await fetchTradeBook();
                setTradebookData(data.tradebook); // Adjust based on your API structure
            } catch (err) {
                setError('Failed to fetch holdings');
            } finally {
                setLoading(false);
            }
        };

        loadPositions();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div>
            <TradeBook tradebookData={tradebookData}/>
        </div>
    )
}

export default TradeBookPage
