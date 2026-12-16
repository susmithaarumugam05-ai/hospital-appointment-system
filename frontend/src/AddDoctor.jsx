import { useState } from "react";
import api from "./api";

const empty = { name: "", email: "", password: "", specialization: "",
  start_time: "", end_time: "" };

export default function AddDoctor() {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      await api.post("/doctors", form);
      setMessage("Doctor added");
      setForm(empty);
    } catch (err) {
      setMessage(err.response?.data?.error || "Server connect aagala");
    }
  }

  const types = { email: "email", password: "password",
    start_time: "time", end_time: "time" };

  return (
    <form onSubmit={submit}>
      <h3>Add Doctor</h3>
      {Object.keys(empty).map((key) => (
        <input key={key} placeholder={key} title={key}
          type={types[key] || "text"} value={form[key]} required
          onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      ))}
      <button>Add</button>
      <p>{message}</p>
    </form>
  );
}