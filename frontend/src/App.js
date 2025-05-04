import "./App.css";
import { Routes, Route, useLocation } from "react-router-dom";
import { useState } from "react";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import SignInPage from "./pages/SingInPage";
// import SignUpPage from "./pages/SignUpPage";
import OrderBookPage from "./pages/OrderBookPage";
import TradeBookPage from "./pages/TradeBookPage";
import PositionsPage from "./pages/PositionsPage";
import HoldingsPage from "./pages/HoldingsPage";
import UpstoxCallback from "./components/call_handler/UpstoxCallback";
import Navbar from "./components/navbars/Navbar";

import TvJsonForm from "./pages/TempPage";

import { ThemeProvider } from "./context/ThemeContext";

function App() {
  const location = useLocation();
  // const [brokersecret, setBrokerSecret] = useState(null);
  // const [brokerApiKey, setBrokerApiKey] = useState(null);
  // console.log("brokersecret", brokersecret);
  // console.log("brokerApiKey", brokerApiKey);
  return (
    <ThemeProvider>
      <div className="App">
        {/* <Navbar /> */}
        {location.pathname !== "/" &&
          location.pathname.toLowerCase() !== "/signin" &&
          location.pathname.toLowerCase() !== "/signup" && <Navbar />}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/SignIn"
            element={<SignInPage isLoginInitial={true} />}
          />
          <Route
            path="/SignUp"
            element={<SignInPage isLoginInitial={false} />}
          />
          {/* <Route path="/SignUp" element={<SignUpPage />} /> */}
          <Route path="/Dashboard" element={<DashboardPage />} />
          <Route path="/OrderBook" element={<OrderBookPage />} />
          <Route path="/TradeBook" element={<TradeBookPage />} />
          <Route path="/Positions" element={<PositionsPage />} />
          <Route path="/Holdings" element={<HoldingsPage />} />
          <Route path="/Dashboard/callback" element={<UpstoxCallback />} />

          <Route path="/tvjson" element={<TvJsonForm />} />

   

        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;
