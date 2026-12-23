import { useEffect, useState } from "react";
import api from "./api";
import { toast } from "./toast";

function makeSlots(start, end) {
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const pad = (n) => String(n).padStart(2, "0");
  const slots = [];
  for (let m = toMin(start); m < toMin(end); m += 30) {
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

function isoWeekday(dateText) {
  const day = new Date(`${dateText}T00:00`).getDay();
  return day === 0 ? 7 : day;
}

export default function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [list, setList] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [booked, setBooked] = useState([]);
  const [rescheduleId, setRescheduleId] = useState(null);

  const showError = (err) =>
    toast.error(err.response?.data?.error || "Cannot connect to server");

  const loadList = () =>
    api.get("/appointments").then((res) => setList(res.data)).catch(showError);

  useEffect(() => {
    api.get("/doctors").then((res) => setDoctors(res.data)).catch(showError);
    loadList();
  }, []);

  const doctor = doctors.find((d) => d.id === Number(doctorId));

  const loadBooked = () => {
    if (!doctorId || !date) return setBooked([]);
    api
      .get(`/doctors/${doctorId}/booked`, { params: { date } })
      .then((res) => setBooked(res.data))
      .catch(showError);
  };

  useEffect(() => {
    loadBooked();
  }, [doctorId, date]);

  const worksOnDate =
    doctor && date
      ? doctor.working_days.split(",").includes(String(isoWeekday(date)))
      : true;

  const freeSlots =
    doctor && date && worksOnDate
      ? makeSlots(doctor.start_time, doctor.end_time).filter(
          (t) => !booked.includes(t) && new Date(`${date}T${t}`) > new Date()
        )
      : [];

  function startReschedule(a) {
    setRescheduleId(a.id);
    setDoctorId(String(a.doctor_id));
    setDate("");
    setTime("");
    toast.success("Choose a new date and time");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stopReschedule() {
    setRescheduleId(null);
    setDoctorId("");
    setDate("");
    setTime("");
  }

  async function submit(e) {
    e.preventDefault();
    try {
      if (rescheduleId) {
        await api.patch(`/appointments/${rescheduleId}/reschedule`, {
          slot_time: `${date} ${time}`,
        });
        toast.success("Appointment rescheduled");
        setRescheduleId(null);
      } else {
        await api.post("/appointments", {
          doctor_id: doctorId,
          slot_time: `${date} ${time}`,
        });
        toast.success("Appointment booked");
      }
      loadList();
      loadBooked();
      setTime("");
    } catch (err) {
      showError(err);
    }
  }

  async function cancel(id) {
    try {
      await api.patch(`/appointments/${id}`, { status: "cancelled" });
      toast.success("Appointment cancelled");
      if (id === rescheduleId) stopReschedule();
      loadList();
      loadBooked();
      setTime("");
    } catch (err) {
      showError(err);
    }
  }

  return (
    <div>
      <h3>{rescheduleId ? "Reschedule Appointment" : "Book Appointment"}</h3>
      <form onSubmit={submit}>
        <select
          value={doctorId}
          required
          disabled={!!rescheduleId}
          onChange={(e) => {
            setDoctorId(e.target.value);
            setTime("");
          }}
        >
          <option value="">Select doctor</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} - {d.specialization}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          min={new Date().toLocaleDateString("en-CA")}
          required
          onChange={(e) => {
            setDate(e.target.value);
            setTime("");
          }}
        />
        {!worksOnDate && (
          <p className="form-error">Doctor is not available on this day</p>
        )}

        <select value={time} required onChange={(e) => setTime(e.target.value)}>
          <option value="">Select time</option>
          {freeSlots.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <button>{rescheduleId ? "Confirm new time" : "Book"}</button>
        {rescheduleId && (
          <button type="button" className="btn-secondary" onClick={stopReschedule}>
            Cancel reschedule
          </button>
        )}
      </form>

      <h3>My Appointments</h3>
      <ul>
        {list.length === 0 && <li>No appointments yet</li>}
        {list.map((a) => (
          <li key={a.id}>
            <b>{a.doctor}</b> | {a.slot_time}{" "}
            <span className={`badge ${a.status}`}>{a.status}</span>{" "}
            {a.status === "booked" && (
              <>
                <button className="btn-secondary" onClick={() => startReschedule(a)}>
                  Reschedule
                </button>
                <button onClick={() => cancel(a.id)}>Cancel</button>
              </>
            )}
            {a.notes && <div className="note">Doctor's note: {a.notes}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}