import "./App.css";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import SignInPage from "./pages/SingInPage";
import SignUpPage from "./pages/SignUpPage";
import OrderBookPage from "./pages/OrderBookPage";
import TradeBookPage from "./pages/TradeBookPage";
import PositionsPage from "./pages/PositionsPage";
import HoldingsPage from "./pages/HoldingsPage";
import UpstoxCallback from "./components/call_handler/UpstoxCallback";
import Navbar from "./components/navbars/Navbar";


function App() {
  return (
    <div className="App">
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/SignIn" element={<SignInPage />} />
        <Route path="/SignUp" element={<SignUpPage />} />
        <Route path="/Dashboard" element={<DashboardPage />} />
        <Route path="/OrderBook" element={<OrderBookPage />} />
        <Route path="/TradeBook" element={<TradeBookPage />} />
        <Route path="/Positions" element={<PositionsPage />} />
        <Route path="/Holdings" element={<HoldingsPage />} />
        <Route path="/Dashboard/callback" element={<UpstoxCallback/>} />
        
      </Routes>
    </div>
  );
}

export default App;
