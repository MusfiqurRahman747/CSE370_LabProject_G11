import { Link } from "react-router-dom";
import { FiClock, FiMapPin, FiPhone } from "react-icons/fi";
import Stars from "./Stars";
import { button, formatPrice, openNow } from "../lib/ui";

export default function ProviderCard({ p, minuteOfDay, serviceId, offersFiltered = false }) {
  const location = [p.office_address, p.area_name, p.city].filter(Boolean).join(", ");
  const open = openNow(p.operating_hours, minuteOfDay);
  const offers = [...p.offers].sort(
    (a, b) => (String(b.service_id) === serviceId) - (String(a.service_id) === serviceId) || a.price - b.price,
  );
  const highlighted = offers.find((o) => String(o.service_id) === serviceId);
  const inquireService = highlighted ?? offers[0];

  return (
    <article className="rounded-3xl border border-ink/5 bg-white shadow-card">
      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[1fr_auto]">
        <div className="flex gap-4">
          <div
            className="hex flex h-14 w-12 shrink-0 items-center justify-center bg-amber-400 font-display text-xl font-bold text-ink"
            aria-hidden="true"
          >
            {p.business_name.charAt(0)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 className="text-xl font-bold leading-tight">{p.business_name}</h3>
              {open !== null && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    open ? "bg-emerald-50 text-emerald-800" : "bg-paper text-ink/55"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${open ? "bg-emerald-500" : "bg-ink/30"}`} aria-hidden="true" />
                  {open ? "Open now" : "Closed now"}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm">
              {p.avg_rating ? (
                <>
                  <Stars value={p.avg_rating} className="text-sm" />
                  <span className="font-semibold tabular-nums">{p.avg_rating}</span>
                  <span className="text-ink/50">
                    ({p.review_count} {p.review_count === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className="text-ink/50">No reviews yet</span>
              )}
            </div>
            {p.description && <p className="mt-3 max-w-xl text-sm leading-6 text-ink/65">{p.description}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/60">
              {location && (
                <span className="flex items-center gap-1.5">
                  <FiMapPin size={14} className="shrink-0 text-ink/40" aria-hidden="true" />
                  {location}
                </span>
              )}
              {p.operating_hours && (
                <span className="flex items-center gap-1.5">
                  <FiClock size={14} className="shrink-0 text-ink/40" aria-hidden="true" />
                  {p.operating_hours}
                </span>
              )}
              {p.phone && (
                <a href={`tel:${p.phone}`} className="flex items-center gap-1.5 hover:text-ink hover:underline">
                  <FiPhone size={14} className="shrink-0 text-ink/40" aria-hidden="true" />
                  {p.phone}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-paper p-4 md:w-48 md:flex-col md:items-stretch md:justify-center md:text-center">
          <div>
            <p className="text-xs text-ink/55">{highlighted ? highlighted.service_name : "Repairs from"}</p>
            <p className="font-display text-3xl font-bold tabular-nums">
              {formatPrice(highlighted ? highlighted.price : p.min_price)}
            </p>
          </div>
          {inquireService && (
            <Link
              to={`/request?service=${inquireService.service_id}&provider=${p.provider_id}`}
              className={button("honey", "md")}
              aria-label={`Send an inquiry to ${p.business_name} for ${inquireService.service_name}`}
            >
              Inquire
            </Link>
          )}
        </div>
      </div>

      <div className="border-t border-line px-5 py-4 sm:px-6">
        <p className="text-xs font-semibold text-ink/55">
          {offersFiltered
            ? "Repairs matching your filters"
            : `${p.offers.length} ${p.offers.length === 1 ? "repair" : "repairs"} listed`}
        </p>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {offers.map((o) => {
            const active = String(o.service_id) === serviceId;
            return (
              <li key={o.service_id}>
                <Link
                  to={`/request?service=${o.service_id}&provider=${p.provider_id}`}
                  title={`Send an inquiry for ${o.service_name}`}
                  className={`inline-flex items-center gap-2 rounded-full border py-1.5 pl-3.5 pr-1.5 text-sm ${
                    active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/75 hover:border-ink/40 hover:text-ink"
                  }`}
                >
                  {o.service_name}
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${active ? "bg-amber-400 text-ink" : "bg-paper text-ink"}`}>
                    {formatPrice(o.price)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
