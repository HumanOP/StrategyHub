import React, { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

const TradeBook = ({ tradebookData }) => {
  const { theme } = useContext(ThemeContext);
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
          return sortConfig.direction === 'asc'
            ? new Date(aValue) - new Date(bValue)
            : new Date(bValue) - new Date(aValue);
        }
        return sortConfig.direction === 'asc'
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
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

  return (
    <div className={`w-full min-h-screen p-6 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold">Trade Book</h1>
        <p className="text-base-content/60">View your trading history and executed orders</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 text-center">
        {Object.entries({
          'Total Trades': tradebookData.length,
          'Buy Trades': tradebookData.filter(trade => trade.action === 'BUY').length,
          'Sell Trades': tradebookData.filter(trade => trade.action === 'SELL').length,
        }).map(([key, value], index) => (
          <div key={index} className={`p-4 rounded-lg shadow-lg transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`}>
            <div className="text-lg font-medium mb-2 capitalize">{key}</div>
            <div className="text-2xl font-semibold">{value}</div>
          </div>
        ))}
      </div>

      <div className={`rounded-lg shadow-lg overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`}>
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse">
            <thead className={`text-left font-semibold text-sm uppercase ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-300 text-gray-700'}`}> 
              <tr>
                {[ 'Symbol', 'Exchange', 'Product', 'Action', 'Quantity', 'Average Price', 'Trade Value', 'Order ID', 'Timestamp' ].map((header, index) => (
                  <th key={index} onClick={() => handleSort(header.toLowerCase().replace(/\s/g, '_'))} className="px-4 py-3 cursor-pointer hover:bg-opacity-50">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((trade, idx) => (
                <tr key={idx} className={`hover:bg-opacity-50 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}>
                  <td className="px-4 py-3 font-medium">{trade.symbol}</td>
                  <td className="px-4 py-3">{trade.exchange}</td>
                  <td className="px-4 py-3">{trade.product}</td>
                  <td className={`px-4 py-3 font-bold ${trade.action === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>{trade.action}</td>
                  <td className="px-4 py-3 text-right font-mono">{trade.quantity}</td>
                  <td className="px-4 py-3 text-right font-mono">{trade.average_price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-mono">{trade.trade_value.toFixed(2)}</td>
                  <td className="px-4 py-3 font-mono text-sm">{trade.orderid}</td>
                  <td className="px-4 py-3 text-right">{new Date(trade.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TradeBook;