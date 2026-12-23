import { useEffect, useState } from "react";
import api from "./api";
import { toast } from "./toast";

export default function Profile({ onClose }) {
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [current, setCurrent] = useState("");
  const [newPw, setNewPw] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setMe(res.data))
      .catch((err) =>
        setError(err.response?.data?.error || "Cannot connect to server")
      );
  }, []);

  async function changePassword(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/auth/password", {
        current_password: current,
        new_password: newPw,
      });
      toast.success("Password changed");
      setShowPw(false);
      setCurrent("");
      setNewPw("");
    } catch (err) {
      toast.error(err.response?.data?.error || "Cannot connect to server");
    } finally {
      setSaving(false);
    }
  }

  let rows = [];
  if (me) {
    rows = [["Email", me.email], ["Role", me.role]];
    if (me.role === "doctor") {
      rows.push(
        ["Specialization", me.specialization],
        ["Working hours", `${me.start_time} - ${me.end_time}`],
        ["Total appointments", me.total],
        ["Upcoming", me.upcoming]
      );
    } else if (me.role === "patient") {
      rows.push(
        ["Total appointments", me.total],
        ["Upcoming", me.upcoming],
        ["Completed", me.completed]
      );
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {error && <p className="form-error">{error}</p>}
        {!me && !error && <p>Loading...</p>}
        {me && (
          <>
            <div className="profile-head">
              <div className="avatar big">{me.name.charAt(0).toUpperCase()}</div>
              <h3>{me.name}</h3>
            </div>
            {rows.map(([label, value]) => (
              <div className="profile-row" key={label}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}

            {showPw ? (
              <form className="pw-form" onSubmit={changePassword}>
                <label className="field-label">Current password</label>
                <input type="password" value={current} required
                  onChange={(e) => setCurrent(e.target.value)} />
                <label className="field-label">New password (8+ characters)</label>
                <input type="password" value={newPw} minLength={8} required
                  onChange={(e) => setNewPw(e.target.value)} />
                <div className="modal-actions">
                  <button type="button" className="btn-secondary"
                    onClick={() => setShowPw(false)}>
                    Cancel
                  </button>
                  <button disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                </div>
              </form>
            ) : (
              <button className="btn-secondary pw-toggle" onClick={() => setShowPw(true)}>
                Change password
              </button>
            )}
          </>
        )}
        {!showPw && (
          <div className="modal-actions">
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
}