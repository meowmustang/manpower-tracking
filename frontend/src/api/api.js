import axios from "axios";
import { getToken } from "../utils/auth";

const api = axios.create({
  baseURL: "https://manpower-tracking-backend.onrender.com", // 👈 BACKEND URL
});

api.interceptors.request.use(config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
