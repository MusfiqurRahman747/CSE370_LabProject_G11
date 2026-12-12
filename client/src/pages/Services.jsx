import { useEffect, useState } from "react";
import { FiSearch, FiX, FiAlertCircle, FiInbox } from "react-icons/fi";
import { api } from "../lib/api";
import ServiceCard from "../components/ServiceCard";

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-3xl bg-white p-6 ring-1 ring-ink/10">
      <div className="h-12 w-12 rounded-2xl bg-amber-100" />
      <div className="mt-5 h-5 w-2/3 rounded-full bg-ink/10" />
      <div className="mt-3 h-3.5 w-full rounded-full bg-ink/5" />
      <div className="mt-2 h-3.5 w-4/5 rounded-full bg-ink/5" />
      <div className="mt-6 h-10 w-full rounded-xl bg-ink/5" />
    </div>
  );
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError("");
    api("/services")
      .then(setServices)
      .catch(() => setError("Could not load services. Is the server running?"))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const categories = [
    "All",
    ...new Set(services.map((s) => s.category).filter(Boolean)),
  ];
  const q = search.trim().toLowerCase();
  const filtered = services.filter(
    (s) =>
      (category === "All" || s.category === category) &&
      [s.service_name, s.category, s.product_type].some((v) =>
        v?.toLowerCase().includes(q),
      ),
  );

  const hasFilters = q !== "" || category !== "All";
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
  };

  return (
    <div className="pb-10 pt-2 sm:pt-4">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
          Our services
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink/60">
          Choose a service to see the verified providers who offer it.
        </p>
      </div>

      {/* Search + categories */}
      <div className="mx-auto mt-10 max-w-3xl">
        <div className="relative">
          <FiSearch
            size={20}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services, e.g. laptop, mobile, AC..."
            aria-label="Search services"
            className="w-full rounded-2xl bg-white py-4 pl-12 pr-12 text-ink shadow-xl shadow-ink/5 outline-none ring-1 ring-ink/10 transition placeholder:text-ink/35 hover:ring-ink/20 focus:ring-2 focus:ring-amber-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition hover:bg-stone-100 hover:text-ink"
            >
              <FiX size={18} />
            </button>
          )}
        </div>

        {categories.length > 1 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  category === c
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-ink/60 ring-1 ring-ink/10 hover:text-ink hover:ring-amber-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Result count */}
      {!loading && !error && services.length > 0 && (
        <div className="mt-10 flex items-center justify-between">
          <p className="text-sm font-semibold text-ink/50">
            {filtered.length} {filtered.length === 1 ? "service" : "services"}
            {category !== "All" && ` in ${category}`}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-ink underline decoration-amber-400 decoration-2 underline-offset-4 transition hover:text-amber-600"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-3xl bg-red-50 p-10 text-center ring-1 ring-red-100"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
            <FiAlertCircle size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-ink">Something went wrong</h2>
          <p className="mt-2 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-6 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 && (
        <div className="mx-auto mt-10 flex max-w-md flex-col items-center rounded-3xl bg-amber-50 p-10 text-center ring-1 ring-amber-100">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <FiInbox size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-ink">No services found</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            {hasFilters
              ? "Try a different keyword or category."
              : "There are no services available right now."}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <ServiceCard key={s.service_id} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}