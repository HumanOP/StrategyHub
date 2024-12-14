import React, { useState } from "react";

const OrderBook = ({ orderStats, orderData }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const sortData = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sortedData = [...orderData].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];

      if (typeof aValue === "number" && typeof bValue === "number") {
        return direction === "asc" ? aValue - bValue : bValue - aValue;
      } else {
        return direction === "asc"
          ? String(aValue).localeCompare(String(bValue))
          : String(bValue).localeCompare(String(aValue));
      }
    });

    return sortedData;
  };

  const sortedOrders = sortConfig.key
    ? sortData(sortConfig.key)
    : orderData;

  const exchangeColors = {
    NSE: "badge-accent",
    BSE: "badge-neutral",
    NFO: "badge-secondary",
    MCX: "badge-primary",
  };

  const orderTypeColors = {
    MARKET: "badge-primary",
    LIMIT: "badge-info",
    SL: "badge-warning",
    "SL-M": "badge-warning",
  };

  const productTypeColors = {
    CNC: "badge-secondary",
    MIS: "badge-accent",
    NRML: "badge-neutral",
  };

  const statusColors = {
    complete: "badge-success",
    rejected: "badge-error",
    cancelled: "badge-error",
    open: "badge-warning",
    pending: "badge-warning",
    "trigger pending": "badge-info",
  };

  return (
    <div className="w-full">
      {/* Header Section */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Order Book</h1>
        <p className="text-base-content/60">Track and manage your trading orders</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {[
          { title: "Buy Orders", value: orderStats.total_buy_orders, color: "text-success", badge: "badge-success", desc: "Long Positions" },
          { title: "Sell Orders", value: orderStats.total_sell_orders, color: "text-error", badge: "badge-error", desc: "Short Positions" },
          { title: "Completed Orders", value: orderStats.total_completed_orders, color: "text-success", badge: "badge-success", desc: "Executed" },
          { title: "Open Orders", value: orderStats.total_open_orders, color: "text-warning", badge: "badge-warning", desc: "Pending" },
          { title: "Rejected Orders", value: orderStats.total_rejected_orders, color: "text-error", badge: "badge-error", desc: "Failed" },
        ].map((stat, index) => (
          <div className="stat-card" key={index}>
            <div className="stat">
              <div className="stat-title">{stat.title}</div>
              <div className={`stat-value ${stat.color}`}>{stat.value}</div>
              <div className="stat-desc mt-2">
                <div className={`badge ${stat.badge}`}>{stat.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="table w-full">
          <thead className="table-header">
            <tr>
              {[
                { key: "symbol", label: "Trading Symbol" },
                { key: "exchange", label: "Exchange" },
                { key: "action", label: "Transaction Type" },
                { key: "quantity", label: "Quantity" },
                { key: "price", label: "Price" },
                { key: "trigger_price", label: "Trigger Price" },
                { key: "pricetype", label: "Order Type" },
                { key: "product", label: "Product Type" },
                { key: "orderid", label: "Order ID" },
                { key: "order_status", label: "Status" },
                { key: "timestamp", label: "Time" },
              ].map((col) => (
                <th
                  key={col.key}
                  onClick={() => sortData(col.key)}
                  className="cursor-pointer hover:bg-base-300"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedOrders.map((order, index) => (
              <tr key={index} className="hover:bg-base-200">
                <td className="font-medium">{order.symbol}</td>
                <td>
                  <div className={`badge ${exchangeColors[order.exchange] || "badge-ghost"}`}>
                    {order.exchange}
                  </div>
                </td>
                <td>
                  <div className={`badge ${order.action === "BUY" ? "badge-success" : "badge-error"}`}>
                    {order.action}
                  </div>
                </td>
                <td className="numeric-cell">{order.quantity}</td>
                <td className="numeric-cell">{order.price}</td>
                <td className="numeric-cell">{order.trigger_price}</td>
                <td>
                  <div className={`badge ${orderTypeColors[order.pricetype] || "badge-ghost"}`}>
                    {order.pricetype}
                  </div>
                </td>
                <td>
                  <div className={`badge ${productTypeColors[order.product] || "badge-ghost"}`}>
                    {order.product}
                  </div>
                </td>
                <td className="font-mono text-sm">{order.orderid}</td>
                <td>
                  <div className={`badge ${statusColors[order.order_status.toLowerCase()] || "badge-ghost"}`}>
                    {order.order_status}
                  </div>
                </td>
                <td className="text-sm">{order.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderBook;
