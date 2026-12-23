import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import Logo from "./Logo";


export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("name", data.name);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Cannot connect to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-side">
       <h1><Logo size={36} /> City Hospital</h1>
        <p>Book appointments with our doctors quickly and easily.</p>
        <div className="auth-point">✓ Choose your doctor and time slot</div>
        <div className="auth-point">✓ Reschedule or cancel anytime</div>
        <div className="auth-point">✓ View your doctor's notes</div>
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-sub">Login to your account</p>
          <form onSubmit={handleSubmit}>
            <label className="field-label">Email</label>
            <input type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
            <label className="field-label">Password</label>
            <input type="password" placeholder="Enter your password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="form-error">{error}</p>}
            <button disabled={loading}>{loading ? "Please wait..." : "Login"}</button>
          </form>
          <p className="auth-link">
            New patient? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}