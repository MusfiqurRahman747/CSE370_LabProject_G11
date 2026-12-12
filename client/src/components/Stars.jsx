export default function Stars({ value = 0, className = "text-base" }) {
  const full = Math.round(value);
  return (
    <span className={`${className} tracking-wide text-amber-400`} aria-label={`${value} out of 5 stars`}>
      {"★".repeat(full)}
      <span className="text-gray-300">{"★".repeat(5 - full)}</span>
    </span>
  );
}