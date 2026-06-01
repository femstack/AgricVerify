import React, { createContext, useContext, useState, useEffect } from "react";
// import { loginUser, registerUser } from "../api/api";
// import { jwtDecode } from "jwt-decode";
import API from "../api/api"

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load from localStorage on mount
  // ✅ Fetch profile on mount (from /users/me)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/users/me", { withCredentials: true });
        if (res.data?.success) {
          setUser(res.data.data.user);
        }
      } catch (err) {
        console.log("⚠️ No active session:", err.response?.data || err.message);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Save tokens + user
  // const saveAuthData = (user, accessToken, refreshToken) => {
  //   const decoded = jwtDecode(accessToken);
  //   const expiry = decoded.exp * 1000; // ms

  //   setUser(user);
  //   setAccessToken(accessToken);
  //   setRefreshToken(refreshToken);

  //   localStorage.setItem("agriverify_user", JSON.stringify(user));
  //   localStorage.setItem("agriverify_access", accessToken);
  //   localStorage.setItem("agriverify_refresh", refreshToken);
  //   localStorage.setItem("agriverify_access_expiry", expiry);

  //   console.log("✅ User saved:", user);
  //   console.log("🔑 Access token saved:", accessToken);
  //   console.log("🔑 Refresh token saved:", refreshToken);
  //   console.log("⏰ Expiry:", new Date(expiry).toLocaleString());
  // };

  // Register
 const register = async (formData) => {
    try {
      setLoading(true);
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: formData.role || "farmer",
        location: {
          state: formData.location?.state || "",
          lga: formData.location?.lga || "",
          address: formData.location?.city || "",
          coordinates: [3.3792, 6.5244], // placeholder until you add a picker
        },
        languagePreference: "en",
      };

      const res = await API.post("/auth/register", payload);
      setUser(res.data.data.user);
      localStorage.setItem("agriverify_user", JSON.stringify(res.data.data.user));
      return res.data;
    } catch (err) {
      throw err.response?.data || { message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Login
const login = async (formData) => {
    try {
      setLoading(true);
      const res = await API.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });
      setUser(res.data.data.user);
      localStorage.setItem("agriverify_user", JSON.stringify(res.data.data.user));
      return res.data;
    } catch (err) {
      throw err.response?.data || { message: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.error("❌ Logout error:", err.message);
    } finally {
      setUser(null);
      localStorage.removeItem("agriverify_user");
    }
  };

  // Auto-logout when token expires
  // 🔹 Restore session on app load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/auth/me");
        if (res.data.success) {
          setUser(res.data.data.user);
          localStorage.setItem("agriverify_user", JSON.stringify(res.data.data.user));
        }
      } catch (err) {
        console.log("⚠️ No active session:", err.message);
        setUser(null);
        localStorage.removeItem("agriverify_user");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading,
        accessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
