import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft, FiAlertCircle, FiInbox } from "react-icons/fi";
import ProviderCard from "../components/ProviderCard";
import { api } from "../lib/api";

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

const normalize = (value = "") => value.toString().trim().toLowerCase();

export default function ServiceProviders() {
  const { name } = useParams(); // already decoded, e.g. "Laptop Servicing"
  const location = useLocation();
  const [service, setService] = useState(location.state?.service ?? null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([api("/services"), api("/providers")])
      .then(([services, allProviders]) => {
        if (!active) return;

        const selectedService = services.find(
          (item) => normalize(item.service_name) === normalize(name),
        );

        if (!selectedService) {
          setService(null);
          setProviders([]);
          setError("Service not found.");
          return;
        }

        setService(selectedService);
        setProviders(
          allProviders.filter((provider) =>
            provider.offers?.some(
              (offer) => String(offer.service_id) === String(selectedService.service_id),
            ),
          ),
        );
      })
      .catch(() => {
        if (active) setError("Could not load providers for this service. Please try again later.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [name, reloadKey]);

  return (
    <div className="pb-10 pt-2 sm:pt-4">
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink/60 transition hover:text-amber-600"
      >
        <FiArrowLeft size={16} aria-hidden="true" />
        All services
      </Link>

      {/* Header */}
      <div className="mx-auto mt-6 max-w-2xl text-center">
        <span className="text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
          Service providers
        </span>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
          {service?.service_name ?? name}
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink/60">
          {service?.description || "Compare verified local providers offering this service."}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-3xl bg-red-50 p-10 text-center ring-1 ring-red-100"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
            <FiAlertCircle size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-ink">Something went wrong</h2>
          <p className="mt-2 text-sm text-red-700">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
            >
              Try again
            </button>
            <Link
              to="/services"
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-ink ring-1 ring-ink/15 transition hover:bg-stone-50"
            >
              Browse services
            </Link>
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && providers.length === 0 && (
        <div className="mx-auto mt-12 flex max-w-md flex-col items-center rounded-3xl bg-amber-50 p-10 text-center ring-1 ring-amber-100">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <FiInbox size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-ink">No providers yet</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            No providers offer this service right now. Please check back soon or browse another
            service.
          </p>
          <Link
            to="/services"
            className="mt-6 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
          >
            Browse services
          </Link>
        </div>
      )}

      {/* Providers */}
      {!loading && !error && providers.length > 0 && (
        <>
          <p className="mt-12 text-sm font-semibold text-ink/50">
            {providers.length} {providers.length === 1 ? "provider" : "providers"}
          </p>
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {providers.map((provider) => (
              <ProviderCard key={provider.provider_id} p={provider} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}