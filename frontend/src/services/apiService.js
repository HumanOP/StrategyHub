// src/services/apiService.js
import axios from "axios";

const API_BASE_URL = "http://localhost:8000"; // Replace with your backend's base URL

// Configure Axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper function to include authToken conditionally
const includeAuthToken = (config = {}) => {
  const authToken = sessionStorage.getItem("authToken"); // Or localStorage if preferred
  if (authToken) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${authToken}`,
    };
  }
  return config;
};

// GET request
// src/services/apiService.js
export const getRequest = async (url, params = {}, useAuth = true) => {
  const config = {
    params, // Pass query parameters
  };

  if (useAuth) {
    const authToken = sessionStorage.getItem("authToken");
    if (authToken) {
      config.headers = {
        Authorization: `Bearer ${authToken}`,
      };
    }
  }
  console.log(config);
  const response = await apiClient.get(url, config);
  return response.data;
};

// POST request
export const postRequest = async (url, data, useAuth = true) => {
  const config = useAuth ? includeAuthToken() : {};

  const response = await apiClient.post(url, data, config);
  return response.data; // Adjust based on your API's response format
};

// Example API: Fetch positions (uses authToken)
export const fetchHoldings = async () => {
  return getRequest(
    "/holdings",
    { authtoken: sessionStorage.getItem("authToken") },
    false
  ); // Defaults to include authToken
};

export const fetchOrderBook = async () => {
  return getRequest(
    "/orderbook",
    { authtoken: sessionStorage.getItem("authToken") },
    false
  ); // Defaults to include authToken
};

export const fetchPositions = async () => {
  return getRequest(
    "/positions",
    { authtoken: sessionStorage.getItem("authToken") },
    false
  ); // Defaults to include authToken
};

export const fetchTradeBook = async () => {
  return getRequest(
    "/tradebook",
    { authtoken: sessionStorage.getItem("authToken") },
    false
  ); // Defaults to include authToken
};

export const fetchMarginData = async () => {
  return getRequest(
    "/get_margin_data",
    { authtoken: sessionStorage.getItem("authToken") },
    false
  ); // Defaults to include authToken
};

export const fetchOptionForms = async () => {
  return getRequest("/get_option_forms", {}, false); // Defaults to include authToken
};
// Example API: Submit a form (does not use authToken)
export const submitOptionForm = async (formData) => {
  return postRequest("/submit_option_form", formData, false);
};
