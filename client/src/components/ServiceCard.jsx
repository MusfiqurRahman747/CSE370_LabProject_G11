import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { HexIcon } from "./ui";
import { categoryIcon } from "../lib/categoryIcons";
import { formatPrice } from "../lib/ui";

export default function ServiceCard({ s, showCategory = true }) {
  const count = Number(s.provider_count ?? 0);
  const productType = [s.category, s.service_name].includes(s.product_type) ? null : s.product_type;
  return (
    <Link
      to={`/services/${s.service_id}`}
      className="group flex h-full flex-col rounded-3xl border border-ink/5 bg-white p-5 shadow-card hover:border-ink/25"
    >
      <div className="flex items-start gap-3.5">
        <HexIcon icon={categoryIcon(s.category)} tone="soft" size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-snug text-ink">{s.service_name}</h3>
          <p className="mt-0.5 text-sm text-ink/50">
            {[showCategory && s.category, productType].filter(Boolean).join(", ") || "Repair service"}
          </p>
        </div>
        <FiArrowUpRight size={20} aria-hidden="true" className="shrink-0 text-ink/25 group-hover:text-ink" />
      </div>

      {s.description && <p className="mt-4 line-clamp-2 text-sm leading-6 text-ink/60">{s.description}</p>}

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-paper px-4 py-3">
          <div>
            <p className="text-xs text-ink/50">Starting at</p>
            <p className="font-display text-xl font-bold tabular-nums text-ink">
              {count ? formatPrice(s.min_price) : "No offers yet"}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${count ? "bg-ink text-white group-hover:bg-amber-400 group-hover:text-ink" : "bg-white text-ink/50"}`}>
            {count ? `Compare ${count} ${count === 1 ? "shop" : "shops"}` : "Check back soon"}
          </span>
        </div>
      </div>
    </Link>
  );
}
