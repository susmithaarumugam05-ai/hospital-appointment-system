import { useEffect, useState } from "react";
import { subscribe } from "./toast";

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    return subscribe((t) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== t.id));
      }, 3500);
    });
  }, []);

  return (
    <div className="toaster">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {t.type === "success" ? "✓" : "!"} {t.text}
        </div>
      ))}
    </div>
  );
}