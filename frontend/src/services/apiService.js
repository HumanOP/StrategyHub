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

export const getRequest = async (url, params = {}) => {
  const config = {
    params, // Pass query parameters
  };
  const response = await apiClient.get(url, config);
  return response.data;
};

// POST request
export const postRequest = async (url, data) => {


  const response = await apiClient.post(url, data);
  return response.data; // Adjust based on your API's response format
};

// Example API: Fetch positions (uses authToken)
export const fetchHoldings = async () => {
  return getRequest(
    "/holdings",
    { authtoken: sessionStorage.getItem("authToken") }
  );
};

export const fetchOrderBook = async () => {
  return getRequest(
    "/orderbook",
    { authtoken: sessionStorage.getItem("authToken") }
  ); // Defaults to include authToken
};

export const fetchPositions = async () => {
  return getRequest(
    "/positions",
    { authtoken: sessionStorage.getItem("authToken") }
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
  return getRequest("/get_option_forms"); // Defaults to include authToken
};

export const submitOptionForm = async (formData) => {
  return postRequest("/submit_option_form", formData);
};
