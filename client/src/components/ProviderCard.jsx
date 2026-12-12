import { Link } from "react-router-dom";
import Stars from "./Stars";

export default function ProviderCard({ p }) {
  return (
    <article className="flex flex-col rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-400 text-2xl font-black text-ink">
          {p.business_name.charAt(0)}
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold">{p.business_name}</h3>
          <div className="flex items-center gap-2 text-sm">
            {p.avg_rating ? (
              <>
                <Stars value={p.avg_rating} />
                <span className="font-bold">{p.avg_rating}</span>
                <span className="text-ink/50">({p.review_count})</span>
              </>
            ) : (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                New on FixBee
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm text-ink/70">{p.description}</p>
      <p className="mt-3 text-sm text-ink/60">
        📍 {[p.office_address, p.area_name, p.city].filter(Boolean).join(", ")}
      </p>
      {p.phone && (
        <p className="text-sm text-ink/60">
          ☎ <a className="hover:underline" href={`tel:${p.phone}`}>{p.phone}</a>
        </p>
      )}
      {p.email && (
        <p className="text-sm text-ink/60">
          ✉ <a className="hover:underline" href={`mailto:${p.email}`}>{p.email}</a>
        </p>
      )}
      <p className="text-sm text-ink/60">🕒 {p.operating_hours}</p>

      <div className="mt-4 flex-1 space-y-2 border-t border-amber-100 pt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Services offered</p>
        {p.offers.map((o) => (
          <div key={o.service_id} className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold">{o.service_name}</span>
            <span className="flex items-center gap-2">
              <span className="font-extrabold text-amber-600">৳{Number(o.price).toLocaleString()}</span>
              <Link
                to="/request"
                state={{
                  service: { service_id: o.service_id, service_name: o.service_name },
                  provider: { provider_id: p.provider_id, business_name: p.business_name, price: o.price },
                }}
                className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-ink hover:bg-amber-500"
              >
                Request
              </Link>
            </span>
          </div>
        ))}
      </div>
    </article>
  );
}