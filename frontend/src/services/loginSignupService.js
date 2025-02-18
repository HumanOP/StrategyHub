import axios from "axios";

export const postRequest = async (endpoint, data) => {
  return axios.post(`http://localhost:8000${endpoint}`, data);
};
