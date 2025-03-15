import React, { useState, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { FaEllipsisV } from 'react-icons/fa';

const Positions = ({ positions }) => {
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
  const { theme } = useContext(ThemeContext);

  const sortData = (key) => {
    let direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });
  };

  const sortedPositions = [...positions].sort((a, b) => {
    if (sortConfig.key) {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      return typeof aValue === 'number' && typeof bValue === 'number'
        ? sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue
        : sortConfig.direction === 'asc'
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    }
    return 0;
  });

  const badgeClasses = {
    NSE: 'bg-blue-500 text-white',
    BSE: 'bg-gray-500 text-white',
    NFO: 'bg-purple-500 text-white',
    MCX: 'bg-green-500 text-white',
    CNC: 'bg-yellow-500 text-black',
    MIS: 'bg-red-500 text-white',
    NRML: 'bg-blue-500 text-white',
  };

  return (
    <div className={`w-full min-h-screen p-6 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Trading Positions</h1>
        <p className="text-base-content/60">Monitor and manage your active trading positions</p>
      </div>

      <div className={`rounded-lg shadow-lg overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`}>
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse">
            <thead className={`text-left font-semibold text-sm uppercase ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-300 text-gray-700'}`}> 
              <tr>
                {[ 'Symbol', 'Exchange', 'Product', 'Net Qty', 'Avg Price', 'LTP', 'P&L', 'Actions' ].map((header, index) => (
                  <th key={index} onClick={() => sortData(header.toLowerCase().replace(/\s/g, '_'))} className="px-4 py-3 cursor-pointer hover:bg-opacity-50">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedPositions.map((position, idx) => (
                <tr key={idx} className={`hover:bg-opacity-50 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}>
                  <td className="px-4 py-3 font-medium">{position.symbol}</td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[position.exchange] || 'badge-ghost'}`}>{position.exchange}</span></td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[position.product] || 'badge-ghost'}`}>{position.product}</span></td>
                  <td className={`px-4 py-3 ${position.quantity > 0 ? 'text-green-400' : position.quantity < 0 ? 'text-red-400' : ''}`}>{position.quantity}</td>
                  <td className="px-4 py-3 font-mono">{position.average_price}</td>
                  <td className="px-4 py-3 font-mono">{position.ltp || 'N/A'}</td>
                  <td className={`px-4 py-3 font-mono ${position.pnl > 0 ? 'text-green-400' : position.pnl < 0 ? 'text-red-400' : ''}`}>{position.pnl || '0.00'}</td>
                  <td className="px-4 py-3 text-center">
                    <div className="relative group">
                      <button className="text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 p-2 rounded-full">
                        <FaEllipsisV />
                      </button>
                      <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg hidden group-hover:block">
                        <ul className="py-1 text-sm text-gray-700 dark:text-gray-200">
                          <li>
                            <button className="w-full text-left px-4 py-2 hover:bg-red-500 hover:text-white" onClick={() => console.log(`Exiting ${position.symbol}`)}>
                              Exit Position
                            </button>
                          </li>
                          <li>
                            <button className="w-full text-left px-4 py-2 hover:bg-yellow-500 hover:text-white" onClick={() => console.log(`Modifying ${position.symbol}`)}>
                              Modify
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Positions;