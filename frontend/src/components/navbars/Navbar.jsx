import React, {  useContext } from "react";
import { NavLink } from "react-router-dom";
import { ThemeContext } from "../../context/ThemeContext";

const Navbar = () => {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const pages = ["Dashboard", "Holdings", "Orderbook", "Positions", "Tradebook", "TvJSON"];

    // Get the current theme from sessionStorage (default to light)
    // const [theme, setTheme] = useState(sessionStorage.getItem("theme") || "light");

    // useEffect(() => {
    //     sessionStorage.setItem("theme", theme);
    // }, [theme]);

    // const toggleTheme = () => {
    //     setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
    // };

    return (
        <nav style={{ 
            ...styles.navbar, 
            backgroundColor: theme === "dark" ? "#1f2937" : "#f8f9fa" 
        }}>
            {/* Navigation Links */}
            <div style={styles.navLinks}>
                {pages.map((page) => (
                    <NavLink
                        key={page}
                        to={`/${page}`}
                        style={({ isActive }) => ({
                            ...styles.navItem,
                            color: theme === "dark" ? "#ffffff" : "#333",
                            ...(isActive ? styles.activeNavItem : {})
                        })}
                    >
                        {page}
                    </NavLink>
                ))}
            </div>

            {/* Theme Toggle Button */}
            <button 
                onClick={toggleTheme} 
                style={{
                    ...styles.themeButton,
                    backgroundColor: theme === "dark" ? "#4a5568" : "#e2e8f0",
                    color: theme === "dark" ? "#fff" : "#333",
                }}
            >
                {theme === "dark" ? "🌞 Light" : "🌙 Dark"}
            </button>
        </nav>
    );
};

const styles = {
    navbar: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 20px",
        width: "100%",
        position: "sticky",
        top: 0,
        zIndex: 1000,
    },
    navLinks: {
        display: "flex",
        gap: "20px",
    },
    navItem: {
        textDecoration: "none",
        padding: "10px 15px",
        borderRadius: "6px",
        transition: "0.3s",
    },
    activeNavItem: {
        textDecoration: "underline",
        fontWeight: "bold",
        color: "#facc15",
    },
    themeButton: {
        padding: "8px 15px",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        fontWeight: "bold",
        transition: "0.3s",
    },
};

export default Navbar;
