import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import fuck_logo from '../assets/fuck_logo.jpg';
import { ThemeContext } from "../context/ThemeContext";



function HomePage() {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useContext(ThemeContext);

    // const [theme, setTheme] = useState(sessionStorage.getItem("theme") || "light");

    // useEffect(() => {
    //     sessionStorage.setItem("theme", theme);
    // }, [theme]);

    // const toggleTheme = () => {
    //     setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
    // };

    const handleSignupClick = () => {
        navigate("/SignUp");
    };

    const handleSigninClick = () => {
        navigate("/SignIn");
    };

    return (
        <div className={`${theme === "dark" ? "bg-gray-900 text-white" : "bg-white text-gray-900"} min-h-screen flex flex-col items-center justify-center px-6`}>
            <img src={fuck_logo} alt="Logo" className="mb-6 w-50 h-32" />
            {/* <img src={fuck_logo} alt="Logo" /> */}
            {/* Navbar Placeholder (If Needed) */}
            {/* <HomeNav /> */}

            {/* Header Section */}
            <h1 className="text-4xl font-bold mb-6 text-center">FUCK!!!</h1>
            <p className="text-lg mb-8 text-center max-w-lg">
                Your ultimate trading platform. Experience real-time market updates, seamless order execution, and a user-friendly interface.
            </p>

            {/* Action Buttons */}
            <div className="flex gap-4">
                <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded" onClick={handleSignupClick}>
                    Sign Up
                </button>
                <button className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-6 rounded" onClick={handleSigninClick}>
                    Sign In
                </button>
            </div>

            {/* Features Section */}
            <div className="mt-12 text-center">
                <h2 className="text-2xl font-semibold mb-4">Why Trade with Us?</h2>
                <ul className="list-disc list-inside text-lg">
                    <li>Real-time order execution</li>
                    <li>Advanced analytics & trade insights</li>
                    <li>Secure transactions with Upstox integration</li>
                    <li>User-friendly & fast trading experience</li>
                </ul>
            </div>

            {/* Theme Toggle Button */}
            <button
                className="mt-8 px-4 py-2 rounded-lg border transition-all"
                onClick={toggleTheme}
                style={{
                    backgroundColor: theme === "dark" ? "#1f2937" : "#f3f4f6",
                    color: theme === "dark" ? "#f3f4f6" : "#1f2937",
                }}
            >
                Switch to {theme === "dark" ? "Light" : "Dark"} Mode
            </button>
        </div>
    );
}

export default HomePage;
