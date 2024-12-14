import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const UpstoxCallback = () => {
    const navigate = useNavigate();
    useEffect(() => {
        // Check if there is a code in the URL
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        console.log(code);

        if (code) {
            fetch(`http://localhost:8000/broker_connect?code=${code}`)
                .then((response) => response.json())
                .then((data) => {
                    console.log(data);
                    if (data[0]) {
                        sessionStorage.setItem("authToken", data[0]);
                        navigate("/Dashboard");
                    }
                })
                .catch((error) => console.error("Error fetching auth token:", error));
        }
    }, [navigate]);

    return null; // No visible UI for this page
};

export default UpstoxCallback;
