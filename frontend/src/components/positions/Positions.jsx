import React, { useState, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { FaEllipsisV } from 'react-icons/fa';

const Positions = ({ positions }) => {
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
  const { theme } = useContext(ThemeContext);

  const sortData = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedPositions = [...positions].sort((a, b) => {
    if (sortConfig.key) {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      return sortConfig.direction === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    return 0;
  });

  return (
    <div className={`w-full p-4 rounded-lg shadow-md transition-all ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Trading Positions</h1>
        <p className="text-gray-500">Monitor and manage your active trading positions</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-sm text-left border-collapse">
          <thead className={`border-b ${theme === 'dark' ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-800'}`}>
            <tr>
              {['Symbol', 'Exchange', 'Product', 'Net Qty', 'Avg Price', 'LTP', 'P&L', 'Actions'].map((header, index) => (
                <th
                  key={index}
                  onClick={() => sortData(header.toLowerCase().replace(' ', '_'))}
                  className="px-4 py-3 cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedPositions.map((position, idx) => (
              <tr
                key={idx}
                className={`hover:bg-gray-200 dark:hover:bg-gray-700 transition-all border-b ${theme === 'dark' ? 'border-gray-600' : 'border-gray-300'}`}
              >
                <td className="px-4 py-2 font-medium">{position.symbol}</td>
                <td>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${{
                      NSE: 'bg-blue-500 text-white',
                      BSE: 'bg-gray-500 text-white',
                      NFO: 'bg-purple-500 text-white',
                      MCX: 'bg-green-500 text-white',
                    }[position.exchange] || 'bg-gray-300 text-gray-900'}`}
                  >
                    {position.exchange}
                  </span>
                </td>
                <td>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${{
                      CNC: 'bg-yellow-500 text-black',
                      MIS: 'bg-red-500 text-white',
                      NRML: 'bg-blue-500 text-white',
                    }[position.product] || 'bg-gray-300 text-gray-900'}`}
                  >
                    {position.product}
                  </span>
                </td>
                <td className={`px-4 py-2 ${position.quantity > 0 ? 'text-green-500' : position.quantity < 0 ? 'text-red-500' : 'text-gray-500'}`}>{position.quantity}</td>
                <td className="px-4 py-2 font-mono">{position.average_price}</td>
                <td className="px-4 py-2 font-mono">{position.ltp || 'N/A'}</td>
                <td className={`px-4 py-2 font-mono ${position.pnl > 0 ? 'text-green-500' : position.pnl < 0 ? 'text-red-500' : 'text-gray-500'}`}>{position.pnl || '0.00'}</td>
                <td className="px-4 py-2 text-center">
                  <div className="relative">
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
  );
};

export default Positions;
