// src/api.js
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:9321/api", // change to your backend URL
  headers: { "Content-Type": "application/json" },
   withCredentials: true, // ⬅️ Important for cookies
});


// 🔹 Global response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("⚠️ Session expired or unauthorized. Logging out...");

      // Clear any stored user data
      localStorage.removeItem("agriverify_user");

      // Optional: force redirect to login page
      // window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ===== API functions =====

// Register
//  const registerUser = async (userData) => {
//   const { data } = await API.post("/auth/register", userData);
//   return data;
// };

// Login
// const loginUser = async (email, password) => {
//   const { data } = await API.post("/auth/login", { email, password });
//   return data;
// };


// Refresh token
 const refreshToken = async () => {
  const { data } = await API.post("/auth/refresh");
  return data;
};


// ===== REPORT APIs =====
const submitReport = async (reportData) => {
  try {
    const { data } = await API.post("/reports", reportData, {
      withCredentials: true, // ✅ send cookie with request
    });
    console.log("📝 Report data being sent:", reportData);

    return data;
  } catch (err) {
    console.error("❌ Report submission error:", err.response?.data || err.message);
    return {
      success: false,
      message: err.response?.data?.message || "Report submission failed",
    };
  }
};

 const getMyReports = async () => {
  const res = await API.get("/reports");
  return res.data;
};

const getProfile = async () => {
  const res = await API.get("/users/me");
  return res.data;
};

export { submitReport, getMyReports, getProfile };
export default API;