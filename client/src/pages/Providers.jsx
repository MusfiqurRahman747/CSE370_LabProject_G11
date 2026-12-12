import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiSearch,
  FiMapPin,
  FiX,
  FiAlertCircle,
  FiInbox,
  FiSliders,
  FiPlus,
} from "react-icons/fi";
import { api } from "../lib/api";
import ProviderCard from "../components/ProviderCard";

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

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

const fieldClass =
  "w-full rounded-xl bg-white px-4 py-3 text-ink outline-none ring-1 ring-ink/10 transition placeholder:text-ink/35 hover:ring-ink/20 focus:ring-2 focus:ring-amber-400";

export default function Providers() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    api("/providers")
      .then(setProviders)
      .catch(() => setError("Could not load providers. Is the server running?"))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const categories = [
    ...new Set(
      providers.flatMap((p) => p.offers.map((o) => o.category)).filter(Boolean),
    ),
  ].sort();

  const services = [
    ...new Map(
      providers
        .flatMap((p) => p.offers)
        .filter((offer) => !category || offer.category === category)
        .map((offer) => [offer.service_id, offer]),
    ).values(),
  ].sort((a, b) => a.service_name.localeCompare(b.service_name));

  const query = search.trim().toLowerCase();
  const areaQuery = area.trim().toLowerCase();

  const filtered = providers.flatMap((provider) => {
    const matchingOffers = provider.offers.filter((offer) => {
      const price = Number(offer.price);
      return (
        (!category || offer.category === category) &&
        (!serviceId || String(offer.service_id) === serviceId) &&
        (minPrice === "" || price >= Number(minPrice)) &&
        (maxPrice === "" || price <= Number(maxPrice))
      );
    });
    const matchesText =
      !query ||
      [
        provider.business_name,
        provider.description,
        provider.area_name,
        provider.city,
        ...matchingOffers.map((offer) => offer.service_name),
      ].some((value) => value?.toLowerCase().includes(query));
    const matchesArea =
      !areaQuery ||
      [provider.area_name, provider.city, provider.office_address].some((value) =>
        value?.toLowerCase().includes(areaQuery),
      );
    if (!matchingOffers.length || !matchesText || !matchesArea) return [];
    return [{ ...provider, offers: matchingOffers }];
  });

  const activeFilters = [query, areaQuery, category, serviceId, minPrice, maxPrice].filter(
    (v) => v !== "",
  ).length;

  const clearFilters = () => {
    setSearch("");
    setArea("");
    setCategory("");
    setServiceId("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <div className="pb-10 pt-2 sm:pt-4">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
          Verified providers
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink/60">
          Every provider here has been checked by the FixBee team.
        </p>
        <Link
          to="/become-provider"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
        >
          <FiPlus size={16} aria-hidden="true" />
          Become a provider
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-10 rounded-3xl bg-white p-5 shadow-xl shadow-ink/5 ring-1 ring-ink/10 sm:p-8">
        {/* Main search row */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <FiSearch
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Business name or repair service"
              aria-label="Search providers or services"
              className={`${fieldClass} pl-11 pr-11`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition hover:bg-stone-100 hover:text-ink"
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          <div className="relative">
            <FiMapPin
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
            />
            <input
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Area, city or address"
              aria-label="Area or city"
              className={`${fieldClass} pl-11 pr-11`}
            />
            {area && (
              <button
                type="button"
                onClick={() => setArea("")}
                aria-label="Clear area"
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition hover:bg-stone-100 hover:text-ink"
              >
                <FiX size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Toggle for the rest */}
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm font-semibold text-ink ring-1 ring-amber-100 transition hover:bg-amber-100"
          >
            <FiSliders size={16} aria-hidden="true" />
            {showFilters ? "Hide filters" : "More filters"}
            {activeFilters > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-xs text-white">
                {activeFilters}
              </span>
            )}
          </button>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-ink underline decoration-amber-400 decoration-2 underline-offset-4 transition hover:text-amber-600"
            >
              Clear all
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-5 grid gap-5 border-t border-ink/5 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Service category">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setServiceId("");
                }}
                className={fieldClass}
              >
                <option value="">All categories</option>
                {categories.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Repair service">
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className={fieldClass}
              >
                <option value="">All services</option>
                {services.map((service) => (
                  <option key={service.service_id} value={service.service_id}>
                    {service.service_name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Minimum price (৳)">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="No minimum"
                className={fieldClass}
              />
            </Field>

            <Field label="Maximum price (৳)">
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="No maximum"
                className={fieldClass}
              />
            </Field>
          </div>
        )}
      </div>

      {/* Result count */}
      {!loading && !error && providers.length > 0 && (
        <p className="mt-10 text-sm font-semibold text-ink/50">
          {filtered.length} {filtered.length === 1 ? "provider" : "providers"}
        </p>
      )}

      {/* Loading */}
      {loading && (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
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
          <h2 className="mt-5 text-xl font-extrabold text-ink">No providers found</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            {activeFilters > 0
              ? "No providers match these filters. Try changing or clearing them."
              : "There are no providers available right now."}
          </p>
          {activeFilters > 0 && (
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
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProviderCard key={p.provider_id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}