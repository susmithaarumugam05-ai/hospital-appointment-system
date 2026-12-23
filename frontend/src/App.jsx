import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import PatientDashboard from "./PatientDashboard";
import StaffDashboard from "./StaffDashboard";
import ManageDoctors from "./ManageDoctors";
import StatsCards from "./StatsCards";
import Profile from "./Profile";
import Toaster from "./Toaster";
import Logo from "./Logo";
import Home from "./Home";

const menuLabel = {
  patient: "📅 My Appointments",
  doctor: "📋 Patient Appointments",
  admin: "📊 Hospital Overview",
};

function Dashboard() {
  const [showProfile, setShowProfile] = useState(false);

  if (!localStorage.getItem("token")) return <Navigate to="/login" />;
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name") || "User";

  function logout() {
    localStorage.clear();
    window.location.href = "/";
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand"><Logo /> City Hospital</div>
        <nav>
          <div className="nav-item">{menuLabel[role]}</div>
        </nav>

        <div className="sidebar-spacer" />

        <div
          className="profile clickable"
          title="View profile"
          onClick={() => setShowProfile(true)}
        >
          <div className="avatar">{name.charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <b>{name}</b>
            <span>{role}</span>
          </div>
        </div>
        <button className="logout" onClick={logout}>Logout</button>
      </aside>

      <main className="content">
        {role === "patient" && <PatientDashboard />}
        {role === "admin" && <StatsCards />}
        {role === "admin" && <ManageDoctors />}
        {role !== "patient" && <StaffDashboard />}
      </main>

      {showProfile && <Profile onClose={() => setShowProfile(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/dashboard" element={<Dashboard />} />
</Routes>
      <Toaster />
    </BrowserRouter>
  );
}