import React, { useState, useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";

const OrderBook = ({ orderStats, orderData }) => {
  const { theme } = useContext(ThemeContext);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const sortData = (key) => {
    let direction = sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc";
    setSortConfig({ key, direction });
    return [...orderData].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];
      return typeof aValue === "number" && typeof bValue === "number"
        ? direction === "asc" ? aValue - bValue : bValue - aValue
        : direction === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  };

  const sortedOrders = sortConfig.key ? sortData(sortConfig.key) : orderData;

  return (
    <div className={`w-full min-h-screen p-6 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Order Book</h1>
        <p className="text-base-content/60">Track and manage your trading orders</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {Object.entries(orderStats).map(([key, value], index) => (
          <div key={index} className={`p-4 rounded-lg shadow-lg transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="text-lg font-medium mb-2 capitalize">{key.replace(/_/g, " ")}</div>
            <div className="text-2xl font-semibold">{value}</div>
          </div>
        ))}
      </div>

      <div className={`rounded-lg shadow-lg overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`}>
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse">
            <thead className={`text-left font-semibold text-sm uppercase ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-300 text-gray-700'}`}>
              <tr>
                {["Trading Symbol", "Exchange", "Transaction Type", "Quantity", "Price", "Trigger Price", "Order Type", "Product Type", "Order ID", "Status", "Time"].map((label, index) => (
                  <th key={index} className="px-4 py-3 cursor-pointer hover:bg-opacity-50" onClick={() => sortData(label.toLowerCase().replace(/\s/g, "_"))}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedOrders.map((order, index) => (
                <tr key={index} className={`hover:bg-opacity-50 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}>
                  {Object.values(order).map((value, i) => (
                    <td key={i} className="px-4 py-3 text-sm">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderBook;
