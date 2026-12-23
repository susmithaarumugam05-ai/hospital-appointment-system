export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function formatDays(days) {
  const list = days.split(",").map(Number);
  if (list.length === 7) return "Every day";
  return list.map((d) => DAY_NAMES[d - 1]).join(", ");
}

export default function DayPicker({ value, onChange }) {
  function toggle(day) {
    onChange(
      value.includes(day)
        ? value.filter((d) => d !== day)
        : [...value, day].sort()
    );
  }

  return (
    <div className="day-picker">
      {DAY_NAMES.map((name, i) => (
        <button
          type="button"
          key={name}
          className={value.includes(i + 1) ? "day on" : "day"}
          onClick={() => toggle(i + 1)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}