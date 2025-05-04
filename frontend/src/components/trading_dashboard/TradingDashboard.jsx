import React, { useContext, useState, useEffect, useRef } from "react";
import {  FiTrendingUp, FiTrendingDown, FiShield, FiPercent, FiPlus, FiX } from "react-icons/fi";
import { FaRupeeSign } from "react-icons/fa";
import OptionFormScript1 from "../forms/OptionFormScript1";
import OptionFormScript2 from "../forms/OptionFromScript2";
import OptionFormScript3Tv from "../forms/OptionFormScript3Tv";
import { ThemeContext } from "../../context/ThemeContext";
import env from "react-dotenv";

const TradingDashboard = ({ marginData, refreshFormData}) => {
  const { theme } = useContext(ThemeContext);
  const [selectedForm, setSelectedForm] = useState(null);
  const [showFormOptions, setShowFormOptions] = useState(false);
  const authToken = sessionStorage.getItem("authToken");
  const [apiKey, setApiKey] = useState('');
  const [secret, setSecret] = useState('');
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowFormOptions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleConnect = (e) => {
    e.preventDefault();
    const clientId = apiKey;
    // setBrokerSecret(secret);
    // setBrokerApiKey(clientId);
    console.log("secret",secret);
    console.log("apiKey",clientId);
    sessionStorage.setItem("brokerSecret", secret);
    sessionStorage.setItem("brokerApiKey", clientId);

    const redirectUri = encodeURIComponent(env.REDIRECT_URL);
    console.log(clientId);
    console.log(redirectUri);
    window.location.href = `https://api.upstox.com/v2/login/authorization/dialog?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}`;
  };

  return (
    <div  
      className={`p-6  transition-all ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      {!authToken ? (
      
        <div className=" justify-center items-center h-screen">
             <form
      onSubmit={handleConnect}
      className={`max-w-md mx-auto mt-10 p-6 border rounded-lg shadow-md
        ${theme==="dark" ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'}
      `}
    >
      <h2 className="text-2xl font-semibold mb-6 text-center">Broker Credentials</h2>

      <div className="mb-4">
        <label className="block mb-2">Broker API Key</label>
        <input
          type="pasword"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          required
          className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2
            ${theme === "dark"
              ? 'bg-gray-800 border-gray-600 text-white focus:ring-blue-400'
              : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500'}
          `}
        />
      </div>

      <div className="mb-6">
        <label className="block mb-2">Broker Secret</label>
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          required
          className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2
            ${theme === "dark"
              ? 'bg-gray-800 border-gray-600 text-white focus:ring-blue-400'
              : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500'}
          `}
        />
      </div>

      <button
        type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-transform"

      >
        Connect to Broker
      </button>
    </form>

          {/* <button
            onClick={handleConnect}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold rounded-lg shadow-lg hover:scale-105 transition-transform"
          >
            Connect to Broker
          </button> */}
        </div>
      ) : (
        <div className="container mx-auto">
          {/* Fixed Stats Header Below Navbar */}
          <div
            className={`fixed top-[60px] left-0 w-full bg-opacity-95 backdrop-blur-lg z-20 shadow-md px-6 py-2 flex justify-between items-center ${
              theme === "dark" ? "bg-gray-800" : "bg-white"
            }`}
          >
            <div className="flex space-x-4">
              <StatCard theme={theme} icon={<FaRupeeSign />} title="Available" value={marginData.availablecash} />
              <StatCard theme={theme} icon={<FiShield />} title="Collateral" value={marginData.collateral} />
              <StatCard theme={theme} icon={<FiTrendingUp />} title="Unreal P&L" value={marginData.m2munrealized} />
              <StatCard theme={theme} icon={<FiTrendingDown />} title="Realized P&L" value={marginData.m2mrealized} />
              <StatCard theme={theme} icon={<FiPercent />} title="Margin Used" value={marginData.utiliseddebits} />
            </div>

            {/* Add Script Button & Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowFormOptions(!showFormOptions)}
                className="flex items-center bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-md transition-all shadow-md"
              >
                <FiPlus className="mr-2" />
                Add Script
              </button>
              {showFormOptions && (
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg z-10 p-2 ${
                    theme === "dark" ? "bg-gray-800 text-white" : "bg-white text-gray-900"
                  }`}
                >
                  <button
                    onClick={() => {
                      setSelectedForm("script1");
                      setShowFormOptions(false);
                    }}
                    className="block w-full text-left px-4 py-2 rounded-md hover:bg-purple-500 hover:text-white transition"
                  >
                    Script 1
                  </button>
                  <button
                    onClick={() => {
                      setSelectedForm("script2");
                      setShowFormOptions(false);
                    }}
                    className="block w-full text-left px-4 py-2 rounded-md hover:bg-purple-500 hover:text-white transition"
                  >
                    Script 2
                  </button>
                  <button
                    onClick={() => {
                      setSelectedForm("script3_tv");
                      setShowFormOptions(false);
                    }}
                    className="block w-full text-left px-4 py-2 rounded-md hover:bg-purple-500 hover:text-white transition"
                  >
                    TV Script
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Form Display */}
          <div className="mt-16 px-4">
            {selectedForm && (
              <div
                className={`relative mt-6 p-6 rounded-xl shadow-lg transition-all ${
                  theme === "dark" ? "bg-gray-800 text-white" : "bg-white text-gray-900"
                }`}
              >
                <button
                  onClick={() => setSelectedForm(null)}
                  className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition"
                >
                  <FiX />
                </button>
                {selectedForm === "script1" && <OptionFormScript1 onSubmit={refreshFormData} />}
                {selectedForm === "script2" && <OptionFormScript2 onSubmit={refreshFormData} />}
                {selectedForm === "script3_tv" && <OptionFormScript3Tv onSubmit={refreshFormData} />}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value, theme }) => (
  <div
    className={`flex items-center space-x-2 p-2 w-[130px] rounded-md shadow-md border ${
      theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-gray-100 border-gray-300 text-gray-900"
    }`}
  >
    <div className="text-lg text-blue-400">{icon}</div>
    <div>
      <div className="text-xs text-gray-400">{title}</div>
      <div className="text-sm font-bold">{value}</div>
    </div>
  </div>
);

export default TradingDashboard;




// import React, { useState } from 'react';

// import OptionFormScript1 from '../forms/OptionFormScript1';
// import OptionFormScript2 from '../forms/OptionFromScript2';
// import OptionFormScript3_tv from '../forms/OptionFormScript3_tv';
// // import OptionFormScript3_tv from '../forms/OptionFromScript3_tv';
// import env from "react-dotenv";


// const TradingDashboard = ({ marginData }) => {
//   // dotenv.config();  

//   const [selectedForm, setSelectedForm] = useState(null); // To track which form is selected

//   const handleFormSubmit = () => {
//     // Logic for form submission
//     console.log(`${selectedForm} submitted`);
//     setSelectedForm(null); // Go back to the selection button
//   };
//   const authToken = sessionStorage.getItem("authToken")

//   const handleConnect = () => {
//     const clientId = env.BROKER_API_KEY;
//     // console.log(clientId);
//     const redirectUri = encodeURIComponent(env.REDIRECT_URL);
//     // Redirect to the broker connection website
//     window.location.href = `https://api.upstox.com/v2/login/authorization/dialog?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}`;
//   };
//   // const clientId = env.BROKER_API_KEY;
//   // console.log(clientId)

//   console.log(authToken);
//   return (
//     <div>
//       {!authToken ? (
//         <div>
//           <button onClick={handleConnect}>Connect to Broker</button>
//         </div>
//       ) : (
//         <div className="container mx-auto p-6">
//           {/* Dashboard Header */}
//           <div className="mb-12">
//             <h1 className="text-3xl font-bold text-base-content">Trading Dashboard</h1>
//             <p className="text-base-content/60 mt-2">Overview of your trading account and market positions</p>
//           </div>

//           {/* Stats Grid */}
//           <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-6 mb-16">  
//             {/* Available Balance */}
//             <StatCard
//               title="Available Balance"
//               value={marginData.availablecash}
//               valueClass="text-primary"
//               badge="Cash Balance"
//             />

//             {/* Collateral */}
//             <StatCard
//               title="Collateral"
//               value={marginData.collateral}
//               valueClass="text-secondary"
//               badge="Total Collateral"
//             />

//             {/* Unrealized P&L */}
//             <StatCard
//               title="Unrealized P&L"
//               value={marginData.m2munrealized}
//               valueClass={getPnlClass(marginData.m2munrealized)}
//               badge="Mark to Market"
//               badgeClass={getPnlBadgeClass(marginData.m2munrealized)}
//             />

//             {/* Realized P&L */}
//             <StatCard
//               title="Realized P&L"
//               value={marginData.m2mrealized}
//               valueClass={getPnlClass(marginData.m2mrealized)}
//               badge="Booked P&L"
//               badgeClass={getPnlBadgeClass(marginData.m2mrealized)}
//             />

//             {/* Utilised Margin */}
//             <StatCard
//               title="Utilised Margin"
//               value={marginData.utiliseddebits}
//               valueClass="text-accent"
//               badge="Used Margin"
//               badgeClass="badge-accent"
//             />
//           </div>


//           <div>
//             {selectedForm === null ? (
//               // Show the selection buttons
//               <div>
//                 <h2>Select a Form</h2>
//                 <button onClick={() => setSelectedForm('script1')}>OptionFormScript1</button>
//                 <button onClick={() => setSelectedForm('script2')}>OptionFormScript2</button>
//                 <button onClick={() => setSelectedForm('script3_tv')}>OptionFormScript3_tv</button>
//               </div>
//             ) : selectedForm === 'script1' ? (
//               // Show OptionFormScript1
//               <div>
//                 <h2>OptionFormScript1</h2>
//                 <OptionFormScript1 onSubmit={handleFormSubmit} />
//               </div>
//             ) : selectedForm === 'script2' ? (
//               // Show OptionFormScript2
//               <div>
//                 <h2>OptionFormScript2</h2>
//                 <OptionFormScript2 onSubmit={handleFormSubmit} />
//               </div>
//             ) : (
//               // Show OptionFormScript3_tv
//               <div>
//                 <h2>OptionFormScript3_tv</h2>
//                 <OptionFormScript3_tv onSubmit={handleFormSubmit} />
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>

//   );
// };

// const StatCard = ({ title, value, valueClass, badge, badgeClass = "badge-neutral" }) => (
//   <div className="stat-card">
//     <div className="stat">
//       <div className="stat-title">{title}</div>
//       <div className={`stat-value ${valueClass}`}>{value}</div>
//       <div className="stat-desc mt-2">
//         <div className={`badge ${badgeClass}`}>{badge}</div>
//       </div>
//     </div>
//   </div>
// );



// const getPnlClass = (value) => {
//   const pnl = parseFloat(value);
//   return pnl > 0 ? "text-success" : pnl < 0 ? "text-error" : "text-neutral";
// };

// const getPnlBadgeClass = (value) => {
//   const pnl = parseFloat(value);
//   return pnl > 0 ? "badge-success" : pnl < 0 ? "badge-error" : "badge-neutral";
// };


// export default TradingDashboard;
