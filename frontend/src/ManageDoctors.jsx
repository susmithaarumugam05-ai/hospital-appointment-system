import { useEffect, useState } from "react";
import api from "./api";
import AddDoctor from "./AddDoctor";

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const showError = (err) =>
    setMessage(err.response?.data?.error || "Cannot connect to server");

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
    });
  }

  async function save(id) {
    try {
      await api.patch(`/doctors/${id}`, form);
      setMessage("Doctor updated");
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
      setMessage("Doctor deleted");
      load();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <div>
      <AddDoctor onAdded={load} />

      <h3>Doctors</h3>
      <p>{message}</p>
      <ul>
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
                <button onClick={() => save(d.id)}>Save</button>
                <button onClick={() => setEditId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <b>{d.name}</b> | {d.specialization} | {d.start_time} - {d.end_time}{" "}
                <button onClick={() => startEdit(d)}>Edit</button>
                <button onClick={() => setToDelete(d)}>Delete</button>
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
              Are you sure you want to delete <b>{toDelete.name}</b>? This cannot be undone.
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