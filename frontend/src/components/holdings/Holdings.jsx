import React, { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';

const Holdings = ({ portfolioStats, holdingsData }) => {
    const { theme } = useContext(ThemeContext);

    return (
        <div className={`w-full min-h-screen p-6 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold">Investor Summary</h1>
            </div>

            {/* Holdings Summary Dashboard Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[ 
                    { title: 'Total Holding Value', value: portfolioStats.totalholdingvalue },
                    { title: 'Total Investment Value', value: portfolioStats.totalinvvalue },
                    { title: 'Total Profit and Loss', value: portfolioStats.totalprofitandloss },
                    { title: 'Total PnL Percentage', value: portfolioStats.totalpnlpercentage }
                ].map((stat, index) => (
                    <div key={index} className={`p-4 rounded-lg shadow-lg transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white'}`}>
                        <div className="text-lg font-medium mb-2">{stat.title}</div>
                        <div className={`text-2xl font-semibold ${stat.value > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {typeof stat.value === 'number' ? stat.value.toFixed(2) : 'N/A'}
                        </div>
                    </div>
                ))}
            </div>

            {/* Holdings Table */}
            <div className={`rounded-lg shadow-lg overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`}>
                <div className="p-4">
                    <div className="overflow-x-auto">
                        <table className="table-auto w-full border-collapse">
                            <thead>
                                <tr className={`text-left font-semibold text-sm uppercase ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-300 text-gray-700'}`}> 
                                    <th className="px-4 py-3 text-left">Trading Symbol</th>
                                    <th className="px-4 py-3 text-left">Exchange</th>
                                    <th className="px-4 py-3 text-left">Quantity</th>
                                    <th className="px-4 py-3 text-left">Product</th>
                                    <th className="px-4 py-3 text-left">Profit and Loss</th>
                                    <th className="px-4 py-3 text-left">PnL Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {holdingsData.map((holding, index) => (
                                    <tr key={index} className={`hover:bg-opacity-50 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}>
                                        <td className="px-4 py-3 text-left font-medium">{holding.symbol}</td>
                                        <td className="px-4 py-3 text-left">
                                            <span className={`px-2 py-1 rounded ${theme === 'dark' ? 'bg-gray-600 text-gray-200' : 'bg-gray-300 text-gray-700'}`}>{holding.exchange}</span>
                                        </td>
                                        <td className="px-4 py-3 text-left">{holding.quantity}</td>
                                        <td className="px-4 py-3 text-left">
                                            <div className={`px-2 py-1 rounded ${theme === 'dark' ? 'bg-gray-600 text-gray-200' : 'bg-gray-300 text-gray-700'}`}>{holding.product}</div>
                                        </td>
                                        <td className={`px-4 py-3 text-left ${holding.pnl > 0 ? 'text-green-400' : holding.pnl < 0 ? 'text-red-400' : ''}`}>
                                            {typeof holding.pnl === 'number' ? holding.pnl.toFixed(2) : 'N/A'}
                                        </td>
                                        <td className={`px-4 py-3 text-left ${holding.pnlpercent > 0 ? 'text-green-400' : holding.pnlpercent < 0 ? 'text-red-400' : ''}`}>
                                            {typeof holding.pnlpercent === 'number' ? holding.pnlpercent.toFixed(2) + '%' : 'N/A'}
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
