import React from 'react'
import Positions from '../components/positions/Positions'
import { useEffect, useState } from 'react';
import { fetchPositions } from '../services/apiService';



function PositionsPage() {

    const [postion_data, setPosition_Data] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadPositions = async () => {
            try {
                setLoading(true);
                const data = await fetchPositions();
                setPosition_Data(data.positions); // Adjust based on your API structure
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
            <Positions positions={postion_data} />
        </div>
    )
}

export default PositionsPage
