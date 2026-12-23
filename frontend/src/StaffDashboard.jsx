import { useEffect, useState } from "react";
import api from "./api";
import { toast } from "./toast";

export default function StaffDashboard() {
  const role = localStorage.getItem("role");
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState("");
  const [noteId, setNoteId] = useState(null);
  const [noteText, setNoteText] = useState("");

  const showError = (err) =>
    toast.error(err.response?.data?.error || "Cannot connect to server");

  const loadList = () =>
    api.get("/appointments").then((res) => setList(res.data)).catch(showError);

  useEffect(() => {
    loadList();
  }, []);

  async function update(id, newStatus) {
    try {
      await api.patch(`/appointments/${id}`, { status: newStatus });
      toast.success(
        newStatus === "completed" ? "Appointment completed" : "Appointment cancelled"
      );
      loadList();
    } catch (err) {
      showError(err);
    }
  }

  function startNote(a) {
    setNoteId(a.id);
    setNoteText(a.notes || "");
  }

  async function saveNote() {
    try {
      await api.patch(`/appointments/${noteId}/notes`, { notes: noteText });
      toast.success("Note saved");
      setNoteId(null);
      loadList();
    } catch (err) {
      showError(err);
    }
  }

  const filtered = list.filter(
    (a) =>
      (status === "all" || a.status === status) &&
      (!date || a.slot_time.startsWith(date)) &&
      `${a.patient} ${a.doctor}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h3>Appointments</h3>

      <div className="filters">
        <input
          placeholder="Search patient or doctor"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="booked">Booked</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <ul>
        {filtered.length === 0 && <li>No appointments found</li>}
        {filtered.map((a) => (
          <li key={a.id}>
            <b>{a.patient}</b> → {a.doctor} | {a.slot_time}{" "}
            <span className={`badge ${a.status}`}>{a.status}</span>{" "}
            {a.status === "booked" && (
              <>
                <button onClick={() => update(a.id, "completed")}>Complete</button>
                <button onClick={() => update(a.id, "cancelled")}>Cancel</button>
              </>
            )}
            {role === "doctor" && a.status !== "cancelled" && noteId !== a.id && (
              <button className="btn-secondary" onClick={() => startNote(a)}>
                {a.notes ? "Edit note" : "Add note"}
              </button>
            )}

            {noteId === a.id ? (
              <div>
                <textarea
                  value={noteText}
                  maxLength={500}
                  placeholder="Write a note for the patient"
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <button onClick={saveNote}>Save note</button>
                <button className="btn-secondary" onClick={() => setNoteId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              a.notes && <div className="note">Note: {a.notes}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}