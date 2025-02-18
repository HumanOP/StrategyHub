import React, { useState } from 'react';

import OptionFormScript1 from '../forms/OptionFormScript1';
import OptionFormScript2 from '../forms/OptionFromScript2';
import OptionFormScript3_tv from '../forms/OptionFormScript3_tv';
// import OptionFormScript3_tv from '../forms/OptionFromScript3_tv';
import env from "react-dotenv";


const TradingDashboard = ({ marginData }) => {
  // dotenv.config();  

  const [selectedForm, setSelectedForm] = useState(null); // To track which form is selected

  const handleFormSubmit = () => {
    // Logic for form submission
    console.log(`${selectedForm} submitted`);
    setSelectedForm(null); // Go back to the selection button
  };
  const authToken = sessionStorage.getItem("authToken")

  const handleConnect = () => {
    const clientId = env.BROKER_API_KEY;
    // console.log(clientId);
    const redirectUri = encodeURIComponent(env.REDIRECT_URL);
    // Redirect to the broker connection website
    window.location.href = `https://api.upstox.com/v2/login/authorization/dialog?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}`;
  };
  // const clientId = env.BROKER_API_KEY;
  // console.log(clientId)

  console.log(authToken);
  return (
    <div>
      {!authToken ? (
        <div>
          <button onClick={handleConnect}>Connect to Broker</button>
        </div>
      ) : (
        <div className="container mx-auto p-6">
          {/* Dashboard Header */}
          <div className="mb-12">
            <h1 className="text-3xl font-bold text-base-content">Trading Dashboard</h1>
            <p className="text-base-content/60 mt-2">Overview of your trading account and market positions</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-6 mb-16">
            {/* Available Balance */}
            <StatCard
              title="Available Balance"
              value={marginData.availablecash}
              valueClass="text-primary"
              badge="Cash Balance"
            />

            {/* Collateral */}
            <StatCard
              title="Collateral"
              value={marginData.collateral}
              valueClass="text-secondary"
              badge="Total Collateral"
            />

            {/* Unrealized P&L */}
            <StatCard
              title="Unrealized P&L"
              value={marginData.m2munrealized}
              valueClass={getPnlClass(marginData.m2munrealized)}
              badge="Mark to Market"
              badgeClass={getPnlBadgeClass(marginData.m2munrealized)}
            />

            {/* Realized P&L */}
            <StatCard
              title="Realized P&L"
              value={marginData.m2mrealized}
              valueClass={getPnlClass(marginData.m2mrealized)}
              badge="Booked P&L"
              badgeClass={getPnlBadgeClass(marginData.m2mrealized)}
            />

            {/* Utilised Margin */}
            <StatCard
              title="Utilised Margin"
              value={marginData.utiliseddebits}
              valueClass="text-accent"
              badge="Used Margin"
              badgeClass="badge-accent"
            />
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ActionCard
              title="Search Symbols"
              description="Search for trading symbols across different exchanges"
              icon={searchIcon}
              actionText="Search Now"
              actionLink="/search"
            />

            <ActionCard
              title="View Logs"
              description="Monitor your trading activity and system logs"
              icon={logsIcon}
              actionText="View Logs"
              actionLink="/logs"
            />

            <ActionCard
              title="Documentation"
              description="Access detailed guides and API documentation"
              icon={docsIcon}
              actionText="View Docs"
              actionLink="https://docs.openalgo.in"
              external
            />
          </div>
          <div>
            {selectedForm === null ? (
              // Show the selection buttons
              <div>
                <h2>Select a Form</h2>
                <button onClick={() => setSelectedForm('script1')}>OptionFormScript1</button>
                <button onClick={() => setSelectedForm('script2')}>OptionFormScript2</button>
                <button onClick={() => setSelectedForm('script3_tv')}>OptionFormScript3_tv</button>
              </div>
            ) : selectedForm === 'script1' ? (
              // Show OptionFormScript1
              <div>
                <h2>OptionFormScript1</h2>
                <OptionFormScript1 onSubmit={handleFormSubmit} />
              </div>
            ) : selectedForm === 'script2' ? (
              // Show OptionFormScript2
              <div>
                <h2>OptionFormScript2</h2>
                <OptionFormScript2 onSubmit={handleFormSubmit} />
              </div>
            ) : (
              // Show OptionFormScript3_tv
              <div>
                <h2>OptionFormScript3_tv</h2>
                <OptionFormScript3_tv onSubmit={handleFormSubmit} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>

  );
};

const StatCard = ({ title, value, valueClass, badge, badgeClass = "badge-neutral" }) => (
  <div className="stat-card">
    <div className="stat">
      <div className="stat-title">{title}</div>
      <div className={`stat-value ${valueClass}`}>{value}</div>
      <div className="stat-desc mt-2">
        <div className={`badge ${badgeClass}`}>{badge}</div>
      </div>
    </div>
  </div>
);

const ActionCard = ({ title, description, icon, actionText, actionLink, external }) => (
  <div className="card bg-base-100 shadow-lg">
    <div className="card-body">
      <h2 className="card-title flex items-center gap-2">
        {icon}
        {title}
      </h2>
      <p className="text-base-content/70">{description}</p>
      <div className="card-actions justify-end mt-4">
        <a
          href={actionLink}
          className="btn btn-primary"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {actionText}
        </a>
      </div>
    </div>
  </div>
);

const getPnlClass = (value) => {
  const pnl = parseFloat(value);
  return pnl > 0 ? "text-success" : pnl < 0 ? "text-error" : "text-neutral";
};

const getPnlBadgeClass = (value) => {
  const pnl = parseFloat(value);
  return pnl > 0 ? "badge-success" : pnl < 0 ? "badge-error" : "badge-neutral";
};

const searchIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const logsIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);

const docsIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

export default TradingDashboard;
