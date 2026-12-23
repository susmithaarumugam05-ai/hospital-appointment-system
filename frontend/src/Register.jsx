import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import { toast } from "./toast";
import Logo from "./Logo";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      toast.success("Account created. Please login");
      navigate("/login");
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
        <p>Create a free patient account and book your first appointment in minutes.</p>
        <div className="auth-point">✓ No paperwork, no queues</div>
        <div className="auth-point">✓ Your data is kept secure</div>
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <h2>Create account</h2>
          <p className="auth-sub">Register as a patient</p>
          <form onSubmit={submit}>
            <label className="field-label">Full name</label>
            <input name="name" placeholder="Your name" value={form.name}
              onChange={change} required />
            <label className="field-label">Email</label>
            <input name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={change} required />
            <label className="field-label">Password</label>
            <input name="password" type="password" placeholder="At least 8 characters"
              value={form.password} onChange={change} minLength={8} required />
            {error && <p className="form-error">{error}</p>}
            <button disabled={loading}>{loading ? "Please wait..." : "Register"}</button>
          </form>
          <p className="auth-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}