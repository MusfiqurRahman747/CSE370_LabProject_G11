const styles = {
  pending: "bg-gray-100 text-gray-700",
  accepted: "bg-blue-100 text-blue-700",
  in_repair: "bg-amber-100 text-amber-800",
  ready: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  approved: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  rejected: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }) {
  const style = styles[status] ?? "bg-gray-100 text-gray-700";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${style}`}>
      {String(status).replaceAll("_", " ")}
    </span>
  );
}