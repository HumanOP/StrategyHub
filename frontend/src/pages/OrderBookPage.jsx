import React from 'react'
import OrderBook from '../components/orderbook/OrderBook'
import { fetchOrderBook } from '../services/apiService';
import { useEffect, useState } from 'react';


function OrderBookPage() {
  const [orderStats, setOrderStats] = useState(null);
  const [orderData, setOrderData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
      const loadPositions = async () => {
          try {
              setLoading(true);
              const data = await fetchOrderBook();
              // console.log(data.holdings);
              // console.log(data.portfolio_stats);
              // console.log(data);
              setOrderStats(data.order_stats); // Adjust based on your API structure
              setOrderData(data.orders); // Adjust based on your API structure
          } catch (err) {
              setError('Failed to fetch OrderBook');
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
      <OrderBook orderStats={orderStats} orderData={orderData}/>
    </div>  
  )
}

export default OrderBookPage
