import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      await api.post("/auth/register", form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "	Cannot connect to server");
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Patient Register</h2>
      <input name="name" placeholder="Name" value={form.name}
        onChange={change} required />
      <input name="email" type="email" placeholder="Email" value={form.email}
        onChange={change} required />
      <input name="password" type="password" placeholder="Password (8+)"
        value={form.password} onChange={change} minLength={8} required />
      <button>Register</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p><Link to="/">Back to login</Link></p>
    </form>
  );
}