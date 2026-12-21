import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import PatientDashboard from "./PatientDashboard";
import StaffDashboard from "./StaffDashboard";
import AddDoctor from "./AddDoctor";
import ManageDoctors from "./ManageDoctors";
import StatsCards from "./StatsCards";

function Dashboard() {
  if (!localStorage.getItem("token")) return <Navigate to="/" />;
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");

  function logout() {
    localStorage.clear();
    window.location.href = "/";
  }

  return (
    <div>
      <header className="topbar">
        <div>
          <h2>🏥 City Hospital</h2>
          <span className="role-tag">{name} · {role}</span>
        </div>
        <button className="logout" onClick={logout}>Logout</button>
      </header>

      {role === "patient" && <PatientDashboard />}
      {role === "admin" && <StatsCards />}
      {role === "admin" && <ManageDoctors />}
      {role !== "patient" && <StaffDashboard />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}