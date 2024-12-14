import React, { useState, useEffect } from 'react';

const TradeBook = ({ tradebookData }) => {
  const [sortedData, setSortedData] = useState(tradebookData);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  useEffect(() => {
    let sortedArray = [...tradebookData];

    if (sortConfig.key !== null) {
      sortedArray.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
        }

        if (sortConfig.key === 'timestamp') {
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);
          return sortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
        }

        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      });
    }

    setSortedData(sortedArray);
  }, [tradebookData, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const getBadgeClass = (key, value) => {
    const mapping = {
      exchange: {
        NSE: 'badge-accent',
        BSE: 'badge-neutral',
        NFO: 'badge-secondary',
        MCX: 'badge-primary',
      },
      product: {
        CNC: 'badge-secondary',
        MIS: 'badge-accent',
        NRML: 'badge-neutral',
      },
      action: {
        BUY: 'badge-success',
        SELL: 'badge-error',
      },
    };
    return mapping[key]?.[value] || 'badge-ghost';
  };

  return (
    <div className="w-full">
      {/* Header Section */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Trade Book</h1>
        <p className="text-base-content/60">View your trading history and executed orders</p>
      </div>

      {/* Trade Summary */}
      <div className="stats shadow w-full">
        <div className="stat">
          <div className="stat-title">Total Trades</div>
          <div className="stat-value">{tradebookData.length}</div>
          <div className="stat-desc">All executed trades</div>
        </div>
        <div className="stat">
          <div className="stat-title">Buy Trades</div>
          <div className="stat-value text-success">
            {tradebookData.filter((trade) => trade.action === 'BUY').length}
          </div>
        </div>
        <div className="stat">
          <div className="stat-title">Sell Trades</div>
          <div className="stat-value text-error">
            {tradebookData.filter((trade) => trade.action === 'SELL').length}
          </div>
        </div>
      </div>

      {/* Trades Table */}
      <div className="overflow-x-auto bg-base-100 rounded-lg shadow-lg mt-8">
        <table className="table w-full">
          <thead className="sticky top-0 bg-base-200 z-10">
            <tr>
              {['symbol', 'exchange', 'product', 'action', 'quantity', 'average_price', 'trade_value', 'orderid', 'timestamp'].map((key, idx) => (
                <th
                  key={key}
                  className="cursor-pointer hover:bg-base-300"
                  onClick={() => handleSort(key)}
                >
                  {key.replace('_', ' ').toUpperCase()}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 inline-block ml-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                    />
                  </svg>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((trade, idx) => (
              <tr key={idx} className="hover:bg-base-200">
                <td>{trade.symbol}</td>
                <td>
                  <div className={`badge ${getBadgeClass('exchange', trade.exchange)}`}>
                    {trade.exchange}
                  </div>
                </td>
                <td>
                  <div className={`badge ${getBadgeClass('product', trade.product)}`}>
                    {trade.product}
                  </div>
                </td>
                <td>
                  <div className={`badge ${getBadgeClass('action', trade.action)}`}>
                    {trade.action}
                  </div>
                </td>
                <td className="numeric-cell">{trade.quantity}</td>
                <td className="numeric-cell">{trade.average_price}</td>
                <td className="numeric-cell">{trade.trade_value}</td>
                <td className="font-mono text-sm">{trade.orderid}</td>
                <td className="trade-time">{new Date(trade.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TradeBook;
