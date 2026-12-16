import { useEffect, useState } from "react";
import api from "./api";

export default function StaffDashboard() {
  const [list, setList] = useState([]);
  const [message, setMessage] = useState("");

  const showError = (err) =>
    setMessage(err.response?.data?.error || "Server connect aagala");

  const loadList = () =>
    api.get("/appointments").then((res) => setList(res.data)).catch(showError);

  useEffect(() => {
    loadList();
  }, []);

  async function update(id, status) {
    try {
      await api.patch(`/appointments/${id}`, { status });
      setMessage("Updated");
      loadList();
    } catch (err) {
      showError(err);
    }
  }

  return (
    <div>
      <h3>Appointments</h3>
      <p>{message}</p>
      <ul>
        {list.map((a) => (
          <li key={a.id}>
            {a.patient} → {a.doctor} | {a.slot_time} | {a.status}{" "}
            {a.status === "booked" && (
              <>
                <button onClick={() => update(a.id, "completed")}>Complete</button>
                <button onClick={() => update(a.id, "cancelled")}>Cancel</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}