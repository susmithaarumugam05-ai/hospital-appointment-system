export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#ffffff" />
      <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#0b7285" />
    </svg>
  );
}