import { useState } from "react";
import api from "./api";
import { toast } from "./toast";
import DayPicker from "./DayPicker";

const empty = {
  name: "",
  email: "",
  password: "",
  specialization: "",
  start_time: "",
  end_time: "",
  working_days: [1, 2, 3, 4, 5],
};

const labels = {
  name: "Doctor name",
  email: "Email",
  password: "Password (8+ characters)",
  specialization: "Specialization",
  start_time: "Start time",
  end_time: "End time",
};

const types = { email: "email", password: "password",
  start_time: "time", end_time: "time" };

export default function AddDoctor({ onAdded }) {
  const [form, setForm] = useState(empty);

  async function submit(e) {
    e.preventDefault();
    if (form.working_days.length === 0) {
      toast.error("Select at least one working day");
      return;
    }
    try {
      await api.post("/doctors", form);
      toast.success("Doctor added");
      setForm(empty);
      onAdded?.();
    } catch (err) {
      toast.error(err.response?.data?.error || "Cannot connect to server");
    }
  }

  return (
    <form onSubmit={submit}>
      <h3>Add Doctor</h3>
      {Object.keys(labels).map((key) => (
        <div key={key}>
          <label className="field-label">{labels[key]}</label>
          <input
            type={types[key] || "text"}
            value={form[key]}
            required
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </div>
      ))}
      <label className="field-label">Working days</label>
      <DayPicker
        value={form.working_days}
        onChange={(days) => setForm({ ...form, working_days: days })}
      />
      <button>Add Doctor</button>
    </form>
  );
}