import React from 'react';

const Holdings = ({ portfolioStats, holdingsData }) => {
    return (
        <div className="w-full">
            {/* Header */}
            <div className="section-header">
                <h1 className="text-2xl font-semibold text-base-content">
                    Investor Summary
                </h1>
            </div>

            {/* Holdings Summary Dashboard Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Holding Value Card */}
                <div className="stat-card">
                    <div className="stat">
                        <div className="stat-title">Total Holding Value</div>
                        <div className="stat-value text-primary">
                            {portfolioStats.totalholdingvalue.toFixed(2)}
                        </div>
                    </div>
                </div>

                {/* Total Investment Value Card */}
                <div className="stat-card">
                    <div className="stat">
                        <div className="stat-title">Total Investment Value</div>
                        <div className="stat-value text-secondary">
                            {portfolioStats.totalinvvalue.toFixed(2)}
                        </div>
                    </div>
                </div>

                {/* Total Profit and Loss Card */}
                <div className="stat-card">
                    <div className="stat">
                        <div className="stat-title">Total Profit and Loss</div>
                        <div
                            className={`stat-value ${portfolioStats.totalprofitandloss > 0
                                    ? 'text-success'
                                    : 'text-error'
                                }`}
                        >
                            {portfolioStats.totalprofitandloss.toFixed(2)}
                        </div>
                    </div>
                </div>

                {/* Total PnL Percentage Card */}
                <div className="stat-card">
                    <div className="stat">
                        <div className="stat-title">Total PnL Percentage</div>
                        <div
                            className={`stat-value ${portfolioStats.totalpnlpercentage > 0
                                    ? 'text-success'
                                    : 'text-error'
                                }`}
                        >
                            {portfolioStats.totalpnlpercentage.toFixed(2)}%
                        </div>
                    </div>
                </div>
            </div>

            {/* Holdings Table */}
            <div className="card bg-base-100 shadow-lg">
                <div className="card-body">
                    <div className="overflow-x-auto">
                        <table className="table w-full">
                            <thead>
                                <tr>
                                    <th>Trading Symbol</th>
                                    <th>Exchange</th>
                                    <th>Quantity</th>
                                    <th>Product</th>
                                    <th>Profit and Loss</th>
                                    <th>PnL Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {holdingsData.map((holding, index) => (
                                    <tr key={index} className="hover">
                                        <td className="font-medium">{holding.symbol}</td>
                                        <td>
                                            <span
                                                className={`badge badge-${holding.exchange.toLowerCase()}`}
                                            >
                                                {holding.exchange}
                                            </span>
                                        </td>
                                        <td>{holding.quantity}</td>
                                        <td>
                                            <div className="badge badge-ghost">{holding.product}</div>
                                        </td>
                                        <td
                                            className={
                                                holding.pnl > 0
                                                    ? 'text-success'
                                                    : holding.pnl < 0
                                                        ? 'text-error'
                                                        : ''
                                            }
                                        >
                                            {holding.pnl}
                                        </td>
                                        <td
                                            className={
                                                holding.pnlpercent > 0
                                                    ? 'text-success'
                                                    : holding.pnlpercent < 0
                                                        ? 'text-error'
                                                        : ''
                                            }
                                        >
                                            {holding.pnlpercent.toFixed(2)}%
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Holdings;
