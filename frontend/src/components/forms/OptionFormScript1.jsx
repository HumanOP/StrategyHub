import React, { useState, useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import { submitOptionForm } from "../../services/apiService";
import { TextField, Button, Container, Paper, Typography, Grid } from "@mui/material";

const OptionFormScript1 = ({ onSubmit }) => {
    const { theme } = useContext(ThemeContext);
    const isDark = theme === "dark";

    const [formData, setFormData] = useState({
        scriptName: "Script1",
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
        console.log("Submitting form data:", formData);
        const authToken = sessionStorage.getItem("authToken");
        formData.authToken = authToken;

        try {
            const response = await submitOptionForm(formData);
            if (!response.data) {
                throw new Error("Failed to submit form");
            }

            if (onSubmit) onSubmit();
            alert("Form submitted successfully!");
            setFormData({
                scriptName: "Script1",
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
        } catch (error) {
            console.error(error);
            alert("An error occurred while submitting the form: " + error.message);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 4 }}>
            <Paper elevation={3} sx={{ p: 4, backgroundColor: isDark ? "#2c2c2c" : "#fff", color: isDark ? "#fff" : "#000" }}>
                <Typography variant="h5" gutterBottom align="center">
                    Option Form - Script 1
                </Typography>
                <form onSubmit={handleSubmit}>
                    <Grid container spacing={2}>
                        {Object.keys(formData).map((key) => (
                            key !== "scriptName" && (
                                <Grid item xs={12} sm={6} key={key}>
                                    <TextField
                                        fullWidth
                                        label={key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}
                                        type={key === "expiry" ? "date" : key === "sqoffEndTime" ? "time" : "text"}
                                        name={key}
                                        value={formData[key]}
                                        onChange={handleChange}
                                        InputLabelProps={key === "expiry" || key === "sqoffEndTime" ? { shrink: true } : {}}
                                        variant="outlined"
                                        sx={{
                                            input: { color: isDark ? "#fff" : "#000" },
                                            label: { color: isDark ? "#bbb" : "#666" },
                                        }}
                                    />
                                </Grid>
                            )
                        ))}
                    </Grid>
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        sx={{ mt: 3, py: 1.5, fontSize: "16px", fontWeight: "bold" }}
                    >
                        Submit
                    </Button>
                </form>
            </Paper>
        </Container>
    );
};

export default OptionFormScript1;
