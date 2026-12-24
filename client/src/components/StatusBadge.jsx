import { statusLabel } from "../lib/ui";

const styles = {
  pending: "bg-stone-100 text-stone-700 ring-stone-200",
  accepted: "bg-sky-50 text-sky-800 ring-sky-200",
  in_progress: "bg-amber-50 text-amber-800 ring-amber-200",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  rejected: "bg-red-50 text-red-800 ring-red-200",
};

export default function StatusBadge({ status }) {
  const style = styles[status] ?? "bg-stone-100 text-stone-700 ring-stone-200";
  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {statusLabel(status)}
    </span>
  );
}
