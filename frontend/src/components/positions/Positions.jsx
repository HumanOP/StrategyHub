import React, { useState } from 'react';

const Positions = ({ positions }) => {
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });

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
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Trading Positions</h1>
        <p className="text-base-content/60">Monitor and manage your active trading positions</p>
      </div>

      <div className="table-container">
        <table className="table w-full">
          <thead className="table-header">
            <tr>
              {['Trading Symbol', 'Exchange', 'Product Type', 'Net Qty', 'Avg Price', 'LTP', 'P&L', 'Actions'].map(
                (header, index) => (
                  <th
                    key={index}
                    onClick={() => sortData(header.toLowerCase().replace(' ', '_'))}
                    className="cursor-pointer hover:bg-base-300"
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {sortedPositions.map((position, idx) => (
              <tr key={idx} className="hover:bg-base-200">
                <td className="font-medium">{position.symbol}</td>
                <td>
                  <div
                    className={`badge ${
                      {
                        NSE: 'badge-accent',
                        BSE: 'badge-neutral',
                        NFO: 'badge-secondary',
                        MCX: 'badge-primary',
                      }[position.exchange] || 'badge-ghost'
                    }`}
                  >
                    {position.exchange}
                  </div>
                </td>
                <td>
                  <div
                    className={`badge ${
                      {
                        CNC: 'badge-secondary',
                        MIS: 'badge-accent',
                        NRML: 'badge-neutral',
                      }[position.product] || 'badge-ghost'
                    }`}
                  >
                    {position.product}
                  </div>
                </td>
                <td
                  className={
                    position.quantity > 0
                      ? 'position-long'
                      : position.quantity < 0
                      ? 'position-short'
                      : 'position-neutral'
                  }
                >
                  {position.quantity}
                </td>
                <td className="font-mono">{position.average_price}</td>
                <td className="font-mono">{position.ltp || 'N/A'}</td>
                <td
                  className={
                    position.pnl > 0
                      ? 'position-long'
                      : position.pnl < 0
                      ? 'position-short'
                      : 'position-neutral'
                  }
                >
                  {position.pnl || '0.00'}
                </td>
                <td>
                  <div className="dropdown dropdown-end">
                    <label tabIndex={0} className="btn btn-ghost btn-sm">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                        />
                      </svg>
                    </label>
                    <ul
                      tabIndex={0}
                      className="dropdown-content menu menu-compact shadow-lg bg-base-100 rounded-box"
                    >
                      <li>
                        <button
                          className="text-error hover:bg-error hover:text-error-content"
                          onClick={() => console.log(`Exiting ${position.symbol}`)}
                        >
                          Exit Position
                        </button>
                      </li>
                      <li>
                        <button
                          className="text-warning hover:bg-warning hover:text-warning-content"
                          onClick={() => console.log(`Modifying ${position.symbol}`)}
                        >
                          Modify
                        </button>
                      </li>
                    </ul>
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
