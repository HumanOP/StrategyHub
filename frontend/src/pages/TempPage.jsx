import React, { useState, useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

function TvJsonForm() {
    const { theme } = useContext(ThemeContext);
    const [formData, setFormData] = useState({
        underlying_name: "",
        exchange: "",
        strike_price: "",
        option_type: "",
        expiry: ""
    });
    const [responseJson, setResponseJson] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch("http://localhost:8000/tvjson", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            setResponseJson(JSON.stringify(data, null, 2));
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        setLoading(false);
    };

    const containerStyles = {
        backgroundColor: theme === "dark" ? "#1e1e1e" : "#ffffff",
        color: theme === "dark" ? "#ffffff" : "#000000",
        padding: "20px",
        borderRadius: "8px",
        maxWidth: "500px",
        margin: "auto"
    };

    const inputStyles = {
        width: "100%",
        padding: "8px",
        margin: "8px 0",
        border: theme === "dark" ? "1px solid #444" : "1px solid #ccc",
        backgroundColor: theme === "dark" ? "#333" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        borderRadius: "4px"
    };

    const buttonStyles = {
        padding: "10px",
        cursor: "pointer",
        backgroundColor: theme === "dark" ? "#444" : "#007bff",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        width: "100%",
        marginTop: "10px"
    };

    return (
        <div style={containerStyles}>
            <h2>Options Input Form</h2>
            <form onSubmit={handleSubmit}>
                <input style={inputStyles} type="text" name="underlying_name" placeholder="Underlying Name" value={formData.underlying_name} onChange={handleChange} required />
                <input style={inputStyles} type="text" name="exchange" placeholder="Exchange" value={formData.exchange} onChange={handleChange} required />
                <input style={inputStyles} type="number" name="strike_price" placeholder="Strike Price" value={formData.strike_price} onChange={handleChange} required />
                <input style={inputStyles} type="text" name="option_type" placeholder="Option Type (Call/Put)" value={formData.option_type} onChange={handleChange} required />
                <input style={inputStyles} type="date" name="expiry" placeholder="Expiry Date" value={formData.expiry} onChange={handleChange} required />
                <button style={buttonStyles} type="submit" disabled={loading}>{loading ? "Submitting..." : "Submit"}</button>
            </form>
            {responseJson && (
                <div style={{ marginTop: "20px" }}>
                    <h3>Response JSON</h3>
                    <textarea
                        style={{ width: "100%", height: "150px", backgroundColor: "#eee", padding: "10px" }}
                        readOnly
                        value={responseJson}
                    />
                </div>
            )}
        </div>
    );
}

export default TvJsonForm;
