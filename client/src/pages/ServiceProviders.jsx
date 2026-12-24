import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiMapPin, FiPhone } from "react-icons/fi";
import Stars from "../components/Stars";
import { api } from "../lib/api";
import { HexIcon, LoadingRows, Notice } from "../components/ui";
import { categoryIcon } from "../lib/categoryIcons";
import { button, buttonPrimary, buttonSecondary, formatPrice } from "../lib/ui";

const SORTS = [
  { id: "price", label: "Lowest price" },
  { id: "rating", label: "Best rated" },
];

function Stat({ label, value, note }) {
  return (
    <div className="rounded-2xl bg-white/[0.07] px-5 py-4 ring-1 ring-white/10">
      <dt className="text-sm text-white/55">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-bold tabular-nums text-white">{value}</dd>
      {note && <dd className="mt-0.5 text-xs text-white/50">{note}</dd>}
    </div>
  );
}

function PriceSpread({ rows, min, max, avg }) {
  const pos = (price) => (max === min ? 50 : ((price - min) / (max - min)) * 100);
  return (
    <figure className="rounded-3xl border border-ink/5 bg-white p-6 shadow-card sm:p-8">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-display text-xl font-bold">Price spread</span>
        <span className="text-sm text-ink/55">Each hexagon is a shop. The dashed line is the average.</span>
      </figcaption>
      <div className="relative mx-5 mt-12 mb-10 h-2 rounded-full bg-gradient-to-r from-emerald-200 via-amber-200 to-amber-400">
        <span
          className="absolute -top-6 bottom-[-1.5rem] border-l-2 border-dashed border-ink/30"
          style={{ left: `${pos(avg)}%` }}
          aria-hidden="true"
        />
        {rows.map((p, i) => (
          <span
            key={p.provider_id}
            title={`${p.business_name}: ${formatPrice(p.price)}`}
            className={`hex absolute top-1/2 flex h-9 w-8 -translate-x-1/2 items-center justify-center font-display text-xs font-bold ${
              p.price === min ? "bg-ink text-amber-400" : "bg-amber-300 text-ink"
            }`}
            style={{ left: `${pos(p.price)}%`, transform: `translate(-50%, ${i % 2 ? "-110%" : "10%"})` }}
          >
            {p.business_name.charAt(0)}
          </span>
        ))}
      </div>
      <div className="flex justify-between text-sm tabular-nums">
        <span><span className="text-ink/50">Lowest </span><b className="font-semibold">{formatPrice(min)}</b></span>
        <span><span className="text-ink/50">Average </span><b className="font-semibold">{formatPrice(Math.round(avg))}</b></span>
        <span><span className="text-ink/50">Highest </span><b className="font-semibold">{formatPrice(max)}</b></span>
      </div>
    </figure>
  );
}

function RangeMarker({ price, min, max }) {
  const pos = max === min ? 0 : ((price - min) / (max - min)) * 100;
  return (
    <div className="relative h-1.5 w-full rounded-full bg-paper" aria-hidden="true">
      <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink" style={{ left: `${pos}%` }} />
    </div>
  );
}

function Difference({ value }) {
  if (value === null) return null;
  if (Math.abs(value) < 1) return <span className="text-ink/55">Same as average</span>;
  const below = value < 0;
  return (
    <span className={below ? "text-emerald-700" : "text-ink/55"}>
      {formatPrice(Math.abs(value))} {below ? "below" : "above"} average
    </span>
  );
}

export default function ServiceProviders() {
  const { serviceId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("price");
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${serviceId}:${reloadKey}`;
  const [loadedKey, setLoadedKey] = useState("");
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;
    api(`/services/${encodeURIComponent(serviceId)}/compare`)
      .then((result) => {
        if (!active) return;
        setError("");
        setData(result);
      })
      .catch((err) => {
        if (!active) return;
        setData(null);
        setError(err.status === 404 || err.status === 400 ? "notfound" : "failed");
      })
      .finally(() => active && setLoadedKey(`${serviceId}:${reloadKey}`));
    return () => {
      active = false;
    };
  }, [serviceId, reloadKey]);

  const back = (
    <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-ink">
      <FiArrowLeft size={15} aria-hidden="true" />
      All services
    </Link>
  );

  if (loading) {
    return (
      <div>
        {back}
        <div className="mt-6"><LoadingRows rows={4} /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {back}
        <div className="mt-6">
          {error === "notfound" ? (
            <Notice title="This service does not exist" action={<Link to="/services" className={buttonPrimary}>Browse services</Link>}>
              It may have been removed. Pick another service from the list.
            </Notice>
          ) : (
            <Notice
              tone="error"
              title="Prices could not be loaded"
              action={<button type="button" onClick={() => setReloadKey((k) => k + 1)} className={buttonPrimary}>Try again</button>}
            >
              Check that the server is running, then try again.
            </Notice>
          )}
        </div>
      </div>
    );
  }

  const { service, stats, providers } = data;
  const min = Number(stats.min_price);
  const max = Number(stats.max_price);
  const rows = [...providers].sort((a, b) =>
    sort === "rating"
      ? (b.avg_rating ?? -1) - (a.avg_rating ?? -1) || a.price - b.price
      : a.price - b.price || a.business_name.localeCompare(b.business_name),
  );

  return (
    <div>
      <header className="relative overflow-hidden rounded-[2rem] bg-hive px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="absolute inset-0 bg-[radial-gradient(45%_80%_at_85%_0%,rgb(255_176_0/0.25),transparent_70%)]" aria-hidden="true" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden="true">
          <div className="comb-mask [--comb:rgb(255_176_0/0.12)]" />
        </div>
        <div className="relative">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-white/55">
            <Link to="/services" className="hover:text-white">Services</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/services?category=${service.category_id}`} className="hover:text-white">{service.category}</Link>
          </nav>
          <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex max-w-2xl items-start gap-4">
              <HexIcon icon={categoryIcon(service.category)} tone="honey" size="lg" />
              <div>
                <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">{service.service_name}</h1>
                <p className="mt-3 text-lg leading-7 text-white/65">
                  {service.description || "Compare estimated prices from local shops."}
                </p>
              </div>
            </div>
            <Link to={`/request?service=${service.service_id}`} className={`${button("honey", "lg")} self-start md:self-auto`}>
              Send an inquiry
            </Link>
          </div>
          {providers.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Lowest price" value={formatPrice(stats.min_price)} />
              <Stat label="Average price" value={formatPrice(Math.round(stats.avg_price))} />
              <Stat label="Highest price" value={formatPrice(stats.max_price)} />
              <Stat label="Shops" value={stats.provider_count} note={max > min ? `Prices differ by ${formatPrice(max - min)}` : "All the same price"} />
            </dl>
          )}
        </div>
      </header>

      {providers.length === 0 ? (
        <div className="mt-8">
          <Notice title="No shops offer this service yet" action={<Link to="/services" className={buttonSecondary}>Browse other services</Link>}>
            When a verified shop lists this service, its price will appear here.
          </Notice>
        </div>
      ) : (
        <>
          {providers.length > 1 && (
            <div className="mt-8">
              <PriceSpread rows={rows} min={min} max={max} avg={Number(stats.avg_price)} />
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">Prices by shop</h2>
            <div className="inline-flex rounded-full bg-white p-1 shadow-card" role="group" aria-label="Sort shops">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSort(s.id)}
                  aria-pressed={sort === s.id}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${sort === s.id ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-card">
            <div className="hidden grid-cols-[1.6fr_1fr_1.2fr_0.9fr_auto] gap-6 border-b border-line bg-paper/60 px-5 py-3 text-xs font-medium text-ink/55 md:grid">
              <span>Shop</span>
              <span>Estimated price</span>
              <span>Within price range</span>
              <span>Rating</span>
              <span className="w-[76px]" />
            </div>
            <ol>
              {rows.map((p) => {
                const cheapest = p.price === min && max > min;
                return (
                  <li key={p.provider_id} className="grid gap-4 border-b border-line px-5 py-5 last:border-0 md:grid-cols-[1.6fr_1fr_1.2fr_0.9fr_auto] md:items-center md:gap-6">
                    <div className="flex min-w-0 gap-3.5">
                      <span
                        className={`hex flex h-11 w-10 shrink-0 items-center justify-center font-display font-bold ${cheapest ? "bg-amber-400 text-ink" : "bg-paper text-ink/60"}`}
                        aria-hidden="true"
                      >
                        {p.business_name.charAt(0)}
                      </span>
                      <div className="min-w-0">
                      <p className="font-semibold">{p.business_name}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/55">
                        <FiMapPin size={13} aria-hidden="true" />
                        {[p.area_name, p.city].filter(Boolean).join(", ")}
                      </p>
                      {p.phone && (
                        <a href={`tel:${p.phone}`} className="mt-0.5 flex items-center gap-1.5 text-sm text-ink/55 hover:text-ink">
                          <FiPhone size={13} aria-hidden="true" />
                          {p.phone}
                        </a>
                      )}
                      </div>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 font-display text-xl font-bold tabular-nums">
                        {formatPrice(p.price)}
                        {cheapest && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-sans text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                            Lowest
                          </span>
                        )}
                      </p>
                      <p className="text-sm"><Difference value={p.diff_from_avg} /></p>
                    </div>

                    <div className="md:pr-2">
                      <RangeMarker price={p.price} min={min} max={max} />
                      <div className="mt-1.5 flex justify-between text-xs tabular-nums text-ink/40">
                        <span>{formatPrice(min)}</span>
                        <span>{formatPrice(max)}</span>
                      </div>
                    </div>

                    <div className="text-sm">
                      {p.avg_rating ? (
                        <span className="flex items-center gap-1.5">
                          <Stars value={p.avg_rating} className="text-sm" />
                          <span className="tabular-nums text-ink/60">{p.avg_rating}</span>
                        </span>
                      ) : (
                        <span className="text-ink/45">No reviews yet</span>
                      )}
                    </div>

                    <Link
                      to={`/request?service=${service.service_id}&provider=${p.provider_id}`}
                      className={button(cheapest ? "honey" : "secondary", "sm")}
                      aria-label={`Send an inquiry to ${p.business_name}`}
                    >
                      Inquire
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
          <p className="mt-3 text-sm text-ink/50">
            Prices are estimates listed by each shop. The final price is confirmed after the shop sees the item.
          </p>
        </>
      )}
    </div>
  );
}
