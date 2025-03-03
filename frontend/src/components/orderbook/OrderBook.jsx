import React, { useState, useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";

const OrderBook = ({ orderStats, orderData }) => {
  const { theme } = useContext(ThemeContext);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const sortData = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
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

  const badgeClasses = {
    NSE: "badge-accent", BSE: "badge-neutral", NFO: "badge-secondary", MCX: "badge-primary",
    MARKET: "badge-primary", LIMIT: "badge-info", SL: "badge-warning", "SL-M": "badge-warning",
    CNC: "badge-secondary", MIS: "badge-accent", NRML: "badge-neutral",
    complete: "badge-success", rejected: "badge-error", cancelled: "badge-error",
    open: "badge-warning", pending: "badge-warning", "trigger pending": "badge-info"
  };

  return (
    <div className={`w-full p-6 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Order Book</h1>
        <p className="text-base-content/60">Track and manage your trading orders</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {[
          { title: "Buy Orders", value: orderStats.total_buy_orders, color: "text-success", desc: "Long Positions" },
          { title: "Sell Orders", value: orderStats.total_sell_orders, color: "text-error", desc: "Short Positions" },
          { title: "Completed Orders", value: orderStats.total_completed_orders, color: "text-success", desc: "Executed" },
          { title: "Open Orders", value: orderStats.total_open_orders, color: "text-warning", desc: "Pending" },
          { title: "Rejected Orders", value: orderStats.total_rejected_orders, color: "text-error", desc: "Failed" },
        ].map((stat, index) => (
          <div key={index} className={`p-4 rounded-lg shadow-lg transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="text-lg font-medium mb-2">{stat.title}</div>
            <div className={`text-2xl font-semibold ${stat.color}`}>{stat.value}</div>
            <div className="stat-desc mt-2">
              <div className={`badge ${badgeClasses[stat.title] || 'badge-ghost'}`}>{stat.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={`rounded-lg shadow-lg overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse">
            <thead className={`text-left font-semibold text-sm uppercase ${theme === 'dark' ? 'bg-gray-700 text-gray-200' : 'bg-gray-300 text-gray-700'}`}> 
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
                  <td className="px-4 py-3 font-medium">{order.symbol}</td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[order.exchange] || "badge-ghost"}`}>{order.exchange}</span></td>
                  <td className="px-4 py-3"><span className={`badge ${order.action === "BUY" ? "badge-success" : "badge-error"}`}>{order.action}</span></td>
                  <td className="px-4 py-3 text-right">{order.quantity}</td>
                  <td className="px-4 py-3 text-right">{order.price}</td>
                  <td className="px-4 py-3 text-right">{order.trigger_price}</td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[order.pricetype] || "badge-ghost"}`}>{order.pricetype}</span></td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[order.product] || "badge-ghost"}`}>{order.product}</span></td>
                  <td className="px-4 py-3 font-mono text-sm">{order.orderid}</td>
                  <td className="px-4 py-3"><span className={`badge ${badgeClasses[order.order_status.toLowerCase()] || "badge-ghost"}`}>{order.order_status}</span></td>
                  <td className="px-4 py-3 text-sm">{order.timestamp}</td>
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
