import React, { useState } from "react";
import { submitOptionForm } from "../../services/apiService";

const OptionFormScript3_tv = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        scriptName: "Script3_tv",
        underlyingName: "",
        exchange: "",
        strikePrice: "",
        optionType: "CE",
        expiry: "",
        quantity: "",
        sl: "",
        trailSlStep: "",
        trailSl: "",
        tp: "",
        trailTpStep: "",
        trailTp: "",
        gridTopLevel: "",
        gridBottomLevel: "",
        gridInterval: "",
        sqoffEndTime: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("check", formData);
        const authToken = sessionStorage.getItem("authToken");
        formData.authToken = authToken;
        // filteredFormData.append("auth_token", auth_token);

        try {
            // Replace the URL with your actual backend endpoint
            // const response = await submitOptionForm(formDataObject);
            const response = await submitOptionForm(formData);

            if (!response.data) {
                throw new Error("Failed to submit form");
            }

            alert("Form submitted successfully!");
            setFormData({
                authToken: "",
                scriptName: "Script3_tv",
                underlyingName: "",
                exchange: "",
                strikePrice: "",
                optionType: "CE",
                expiry: "",
                quantity: "",
                sl: "",
                trailSlStep: "",
                trailSl: "",
                tp: "",
                trailTpStep: "",
                trailTp: "",
                gridTopLevel: "",
                gridBottomLevel: "",
                gridInterval: "",
                sqoffEndTime: "",
            });

            onSubmit()
        } catch (error) {
            console.log(error);
            alert("An error occurred while submitting the form: " + error.message);
        }
    };

    const styles = {
        form: {
            maxWidth: "400px",
            margin: "20px auto",
            padding: "20px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            backgroundColor: "#f9f9f9",
        },
        formGroup: {
            marginBottom: "15px",
        },
        label: {
            display: "block",
            marginBottom: "5px",
            fontWeight: "bold",
            color: "#333",
        },
        input: {
            width: "100%",
            padding: "8px",
            fontSize: "16px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            boxSizing: "border-box",
        },
        button: {
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            color: "#fff",
            backgroundColor: "#007BFF",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
        },
    };

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
                <label style={styles.label}>Underlying Name:</label>
                <input
                    type="text"
                    name="underlyingName"
                    value={formData.underlyingName}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Exchange</label>
                <input
                    type="text"
                    name="exchange"
                    value={formData.exchange}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Strike Price:</label>
                <input
                    type="float"
                    name="strikePrice"
                    value={formData.strikePrice}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Option Type:</label>
                <select
                    name="optionType"
                    value={formData.optionType}
                    onChange={handleChange}
                    style={styles.input}
                >
                    <option value="CE">CE</option>
                    <option value="PE">PE</option>
                </select>
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Expiry:</label>
                <input
                    type="date"
                    name="expiry"
                    value={formData.expiry}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Quantity:</label>
                <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>SL:</label>
                <input
                    type="number"
                    step="0.01"
                    name="sl"
                    value={formData.sl}
                    onChange={handleChange}
                    style={styles.input}
                    required
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Trail SL Step:</label>
                <input
                    type="number"
                    step="0.01"
                    name="trailSlStep"
                    value={formData.trailSlStep}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Trail SL:</label>
                <input
                    type="number"
                    step="0.01"
                    name="trailSl"
                    value={formData.trailSl}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>TP:</label>
                <input
                    type="number"
                    step="0.01"
                    name="tp"
                    value={formData.tp}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Trail TP Step:</label>
                <input
                    type="number"
                    step="0.01"
                    name="trailTpStep"
                    value={formData.trailTpStep}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Trail TP:</label>
                <input
                    type="number"
                    step="0.01"
                    name="trailTp"
                    value={formData.trailTp}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Grid Top Level:</label>
                <input
                    type="number"
                    name="gridTopLevel"
                    value={formData.gridTopLevel}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Grid Bottom Level:</label>
                <input
                    type="number"
                    name="gridBottomLevel"
                    value={formData.gridBottomLevel}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Grid Interval:</label>
                <input
                    type="number"
                    name="gridInterval"
                    value={formData.gridInterval}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>
            <div style={styles.formGroup}>
                <label style={styles.label}>Sqoff End Time:</label>
                <input
                    type="time"
                    name="sqoffEndTime"
                    value={formData.sqoffEndTime}
                    onChange={handleChange}
                    style={styles.input}
                />
            </div>

            <button type="submit" style={styles.button}>
                Submit
            </button>
        </form>
    );
};

export default OptionFormScript3_tv;
