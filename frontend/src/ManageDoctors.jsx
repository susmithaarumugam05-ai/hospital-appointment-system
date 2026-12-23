import { useEffect, useState } from "react";
import api from "./api";
import AddDoctor from "./AddDoctor";
import { toast } from "./toast";
import DayPicker, { formatDays } from "./DayPicker";

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const showError = (err) =>
    toast.error(err.response?.data?.error || "Cannot connect to server");

  const load = () =>
    api.get("/doctors").then((res) => setDoctors(res.data)).catch(showError);

  useEffect(() => {
    load();
  }, []);

  function startEdit(d) {
    setEditId(d.id);
    setForm({
      specialization: d.specialization,
      start_time: d.start_time,
      end_time: d.end_time,
      working_days: d.working_days.split(",").map(Number),
    });
  }

    async function save(d) {
    if (form.working_days.length === 0) {
      toast.error("Select at least one working day");
      return;
    }

    const changed = [];
    if (form.specialization !== d.specialization) changed.push("Specialization");
    if (form.start_time !== d.start_time || form.end_time !== d.end_time)
      changed.push("Working hours");
    if (form.working_days.join(",") !== d.working_days) changed.push("Working days");

    if (changed.length === 0) {
      toast.success("No changes made");
      setEditId(null);
      return;
    }

    try {
      await api.patch(`/doctors/${d.id}`, form);
      toast.success(`${changed.join(", ")} updated`);
      setEditId(null);
      load();
    } catch (err) {
      showError(err);
    }
  }

  async function confirmDelete() {
    const d = toDelete;
    setToDelete(null);
    try {
      await api.delete(`/doctors/${d.id}`);
      toast.success("Doctor deleted");
      load();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <div>
      <AddDoctor onAdded={load} />

      <h3>Doctors</h3>
      <ul>
        {doctors.length === 0 && <li>No doctors yet</li>}
        {doctors.map((d) => (
          <li key={d.id}>
            {editId === d.id ? (
              <>
                <b>{d.name}</b>
                <input value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
                <input type="time" value={form.start_time}
                  onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
                <input type="time" value={form.end_time}
                  onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
                <DayPicker
                  value={form.working_days}
                  onChange={(days) => setForm({ ...form, working_days: days })}
                />
                <button onClick={() => save(d)}>Save</button>
                <button className="btn-secondary" onClick={() => setEditId(null)}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <b>{d.name}</b> | {d.specialization} | {d.start_time} - {d.end_time}
                <div className="doctor-days">{formatDays(d.working_days)}</div>
                <button className="btn-secondary" onClick={() => startEdit(d)}>Edit</button>
                <button className="btn-danger" onClick={() => setToDelete(d)}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>

      {toDelete && (
        <div className="modal-overlay" onClick={() => setToDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete doctor?</h3>
            <p>
              Are you sure you want to delete <b>{toDelete.name}</b>?
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setToDelete(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}