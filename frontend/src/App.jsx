import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AddDonation from "./pages/AddDonation";
import Pickup from "./pages/Pickup";
import Distribution from "./pages/Distribution";
import Reports from "./pages/Reports";
import { Login, Admin } from "./pages/Admin";
import "./admin.css";

axios.defaults.baseURL = "http://localhost:5000";
axios.defaults.withCredentials = true;

export default function App() {
  const [account, setAccount] = useState(null);
  const [mode, setMode] = useState("checking");
  useEffect(() => {
    let active = true;
    const interceptor = axios.interceptors.response.use(null, error => {
      if (error.response?.status === 401) {
        setAccount(null);
        setMode("login");
      }
      return Promise.reject(error);
    });
    async function init() {
      try {
        const { data } = await axios.get("/auth/setup");
        if (!active) return;
        if (data.required) return setMode("setup");
        const result = await axios.get("/auth/me");
        if (active) setAccount(result.data);
      } catch (error) {
        if (active && error.response?.status !== 401) setMode("offline");
      }
    }
    init();
    return () => { active = false; axios.interceptors.response.eject(interceptor); };
  }, []);
  async function logout() {
    try {
      await axios.post("/auth/logout", {});
      setAccount(null);
      setMode("login");
      window.history.replaceState(null,"","/login");
    } catch (e) {
      if (e.response?.status !== 401) alert("Could not sign out. Check your connection and retry.");
    }
  }
  if (!account) return <Login mode={mode} onLogin={setAccount} />;
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add" element={<AddDonation />} />
        <Route path="/pickup" element={<Pickup />} />
        <Route path="/distribution" element={<Distribution />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/admin" element={<Admin account={account} onUpdate={setAccount} logout={logout} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
