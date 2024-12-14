import React from 'react'
import Holdings from '../components/holdings/Holdings'
import { fetchHoldings } from '../services/apiService';
import { useEffect, useState } from 'react';

function HoldingsPage() {
    const [portfolioStats, setPortfolioStats] = useState(null);
    const [holdingsData, setHoldingsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadPositions = async () => {
            try {
                setLoading(true);
                const data = await fetchHoldings();
                console.log(data.holdings);
                console.log(data.portfolio_stats);
                console.log(data);
                setPortfolioStats(data.portfolio_stats); // Adjust based on your API structure
                setHoldingsData(data.holdings); // Adjust based on your API structure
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
            <Holdings portfolioStats={portfolioStats} holdingsData={holdingsData} />
        </div>


    )
}

export default HoldingsPage
