import axios from "axios";

// Saat development -> http://localhost:3001
// Saat production (deploy) -> ambil dari environment variable VITE_API_URL
const AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  headers: {
    "Content-Type": "application/json",
  },
});

export default AxiosInstance;
