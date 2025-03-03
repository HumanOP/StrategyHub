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

  const isDark = theme === 'dark';

  return (
    <div className={`w-full p-6 rounded-lg shadow-lg ${isDark ? 'bg-gray-800 text-gray-100' : 'bg-white text-gray-900'}`}>
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold mb-2">Trade Book</h1>
        <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>View your trading history and executed orders</p>
      </div>

      {/* Trade Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <SummaryCard title="Total Trades" value={tradebookData.length} color="blue" isDark={isDark} />
        <SummaryCard title="Buy Trades" value={tradebookData.filter(trade => trade.action === 'BUY').length} color="green" isDark={isDark} />
        <SummaryCard title="Sell Trades" value={tradebookData.filter(trade => trade.action === 'SELL').length} color="red" isDark={isDark} />
      </div>

      {/* Trades Table */}
      <div className={`overflow-x-auto rounded-lg shadow-lg ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <table className="table-auto w-full text-sm">
          <thead>
            <tr className={isDark ? 'bg-gray-700' : 'bg-gray-200'}>
              {['symbol', 'exchange', 'product', 'action', 'quantity', 'average_price', 'trade_value', 'orderid', 'timestamp'].map((key) => (
                <th
                  key={key}
                  className="p-3 text-left cursor-pointer hover:bg-opacity-80"
                  onClick={() => handleSort(key)}
                >
                  <div className="flex items-center">
                    <span>{key.replace('_', ' ').toUpperCase()}</span>
                    {sortConfig.key === key && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((trade, idx) => (
              <tr key={idx} className={`border-t ${isDark ? 'border-gray-700 hover:bg-gray-750' : 'border-gray-200 hover:bg-gray-100'}`}>
                <td className="p-3">{trade.symbol}</td>
                <td className="p-3">{trade.exchange}</td>
                <td className="p-3">{trade.product}</td>
                <td className={`p-3 font-bold ${trade.action === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>{trade.action}</td>
                <td className="p-3 text-right">{trade.quantity}</td>
                <td className="p-3 text-right">{trade.average_price}</td>
                <td className="p-3 text-right">{trade.trade_value}</td>
                <td className="p-3 font-mono text-sm">{trade.orderid}</td>
                <td className="p-3 text-right">{new Date(trade.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SummaryCard = ({ title, value, color, isDark }) => {
  const bgColor = isDark ? `bg-${color}-900` : `bg-${color}-100`;
  const textColor = isDark ? `text-${color}-100` : `text-${color}-800`;

  return (
    <div className={`p-6 rounded-lg shadow ${bgColor}`}>
      <div className={`text-lg font-semibold mb-2 ${textColor}`}>{title}</div>
      <div className={`text-3xl font-bold ${textColor}`}>{value}</div>
    </div>
  );
};

export default TradeBook;
