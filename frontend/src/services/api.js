import axios from "axios";

const API = axios.create({
 baseURL: "http://127.0.0.1:8000",
});

// REQUEST — zid token automatiquement

API.interceptors.request.use(
 (config) => {
   const token = localStorage.getItem("token");
   if (token) {
     config.headers.Authorization = `Bearer ${token}`;
   }
   return config;
 },
 (error) => Promise.reject(error)
);

// RESPONSE 
API.interceptors.response.use(
 (response) => response,
 (error) => {
   const status = error.response?.status;

   if (status === 401) {
     localStorage.removeItem("token");
     localStorage.removeItem("role");
     window.location.href = "/";
   }

   // Forbidden — machi admin
   if (status === 403) {
     console.warn("Access denied — admin only");
   }

   // Server error
   if (status === 500) {
     console.error("Server error:", error.response?.data);
   }

   return Promise.reject(error);
 }
);

export default API;