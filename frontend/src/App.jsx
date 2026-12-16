import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import PatientDashboard from "./PatientDashboard";
import StaffDashboard from "./StaffDashboard";
import AddDoctor from "./AddDoctor";
import Register from "./Register";


function Dashboard() {
  if (!localStorage.getItem("token")) return <Navigate to="/" />;
  const role = localStorage.getItem("role");

  function logout() {
    localStorage.clear();
    window.location.href = "/";
  }

  return (
    <div>
      <h2>Welcome {localStorage.getItem("name")} ({role})</h2>
      <button onClick={logout}>Logout</button>
      {role === "patient" && <PatientDashboard />}
      {role === "admin" && <AddDoctor />}
{role !== "patient" && <StaffDashboard />}

    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}