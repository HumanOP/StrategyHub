import React from 'react'
import TradingDashboard from '../components/trading_dashboard/TradingDashboard'
import { fetchMarginData } from '../services/apiService';
import { useEffect, useState } from 'react';


function DashboardPage() {
    const [marginData, setMarginData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const authToken = sessionStorage.getItem("authToken")


    useEffect(() => {
        const loadPositions = async () => {
            try {
                setLoading(true);
                const data = await fetchMarginData();
                setMarginData(data.margin_data); // Adjust based on your API structure
            } catch (err) {
                setError('Failed to fetch holdings');
            } finally {
                setLoading(false);
            }
        };

        loadPositions();
    }, []);

    if (loading&& authToken) {
        return <div>Loading...</div>;
    }

    if (error&& authToken) {
        return <div>Error: {error}</div>;
    }

    return (
        <div>
            <TradingDashboard marginData={marginData} />
        </div>
    )
}

export default DashboardPage
