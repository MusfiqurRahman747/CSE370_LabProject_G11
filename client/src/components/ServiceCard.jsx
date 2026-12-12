import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export default function ServiceCard({ s }) {
  return (
    <Link
      to={`/services/${encodeURIComponent(s.service_name)}`}
      state={{ service: s }}
      className="group flex h-full flex-col rounded-3xl bg-white p-6 shadow-xl shadow-ink/5 ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:ring-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
    >
      {s.category && (
        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
          {s.category}
        </span>
      )}

      <h3 className="mt-4 text-lg font-extrabold text-ink">{s.service_name}</h3>
      {s.product_type && (
        <p className="mt-0.5 text-sm font-semibold text-ink/45">{s.product_type}</p>
      )}

      <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink/60">{s.description}</p>

      <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-bold text-ink transition group-hover:text-amber-600">
        View providers
        <FiArrowRight
          size={16}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}