import { useEffect, useState } from "react";
import api from "./api";

export default function StatsCards() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/stats").then((res) => setData(res.data)).catch(() => setData(null));
  }, []);

  if (!data) return null;

  const items = [
    { label: "Patients", value: data.patients },
    { label: "Doctors", value: data.doctors },
    { label: "Today", value: data.today },
    { label: "Upcoming", value: data.upcoming },
  ];

  return (
    <div className="stats">
      {items.map((i) => (
        <div className="stat" key={i.label}>
          <div className="stat-value">{i.value}</div>
          <div className="stat-label">{i.label}</div>
        </div>
      ))}
    </div>
  );
}