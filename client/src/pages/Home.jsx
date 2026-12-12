import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ServiceCard from "../components/ServiceCard";
import TestimonialsSection from "../components/TestimonialsSection";
import { api } from "../lib/api";

// The real lifecycle of a repair, shown as a tracking line
const stages = [
  {
    title: "Choose a service",
    description: "Pick what needs fixing, from phones to fridges.",
  },
  {
    title: "Pick a provider",
    description: "Compare nearby repair shops and their starting prices.",
  },
  {
    title: "Drop it off",
    description: "Send your request and get a tracking ID straight away.",
  },
  {
    title: "Track until it’s ready",
    description: "See each step, from diagnosis to handover.",
  },
];

function SectionHeading({ title, text, linkTo, linkLabel }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
      <div>
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h2>
        {text && <p className="mt-1.5 max-w-xl text-ink/60">{text}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="text-sm font-bold text-ink underline decoration-amber-400 decoration-2 underline-offset-4 transition hover:decoration-ink"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/services")
      .then(setServices)
      .catch(() => setError("Services couldn’t load. Refresh the page to try again."))
      .finally(() => setLoading(false));
  }, []);

  const categories = [...new Set(services.map((s) => s.category).filter(Boolean))].slice(0, 6);

  return (
    <div className="space-y-20 sm:space-y-24">
      {/* Hero */}
      <section className="grid gap-12 pt-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:pt-10">
        <div>
          <h1 className="max-w-xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Broken today.
            <br />
            Fixed by a local pro.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-ink/65">
            Find a trusted repair shop near you, see the starting price before you go, and
            follow your repair until it’s ready to collect.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/services"
              className="rounded-lg bg-ink px-6 py-3.5 font-bold text-white transition hover:bg-ink/85"
            >
              Find a repair
            </Link>
            <Link
              to="/track"
              className="rounded-lg border-2 border-ink/15 px-6 py-3 font-bold text-ink transition hover:border-ink"
            >
              Track my repair
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="mt-10">
              <p className="text-sm font-semibold text-ink/50">Popular fixes</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Link
                    key={category}
                    to="/services"
                    className="rounded-full bg-amber-100 px-3.5 py-1.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-200"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Repair ticket */}
        <div className="relative">
          <div className="absolute -inset-3 -z-10 rotate-2 rounded-2xl bg-amber-400" aria-hidden="true" />
          <div className="rounded-2xl bg-white shadow-xl shadow-ink/10 ring-1 ring-ink/10">
            <div className="flex items-center justify-between px-6 pt-6">
              <h2 className="text-lg font-extrabold">What needs fixing?</h2>
              {services.length > 0 && (
                <span className="rounded-md bg-ink/5 px-2 py-1 text-xs font-bold text-ink/60">
                  {services.length} services
                </span>
              )}
            </div>

            {/* Perforated tear line */}
            <div className="relative my-5" aria-hidden="true">
              <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[var(--page-bg,#fafaf9)] ring-1 ring-ink/10" />
              <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-[var(--page-bg,#fafaf9)] ring-1 ring-ink/10" />
              <div className="mx-6 border-t-2 border-dashed border-ink/15" />
            </div>

            <div className="px-3 pb-3">
              {loading && <p className="px-3 py-4 text-sm text-ink/50">Loading services…</p>}
              {!loading && services.length === 0 && (
                <p className="px-3 py-4 text-sm text-ink/60">
                  {error || "Services will show here once shops add them."}
                </p>
              )}
              {services.slice(0, 4).map((service) => (
                <Link
                  key={service.service_id}
                  to={`/services/${service.service_id}`}
                  state={{ service }}
                  className="group flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition hover:bg-amber-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{service.service_name}</span>
                    <span className="block text-sm text-ink/50">{service.category}</span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-ink/40 transition group-hover:text-amber-700">
                    View
                  </span>
                </Link>
              ))}
            </div>

            <Link
              to="/services"
              className="block rounded-b-2xl border-t border-ink/10 bg-ink/[0.03] px-6 py-4 text-center text-sm font-bold transition hover:bg-amber-50"
            >
              See every service
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section>
        <SectionHeading
          title="Popular services"
          text="The repairs people book most often."
          linkTo="/services"
          linkLabel="All services"
        />

        {loading && <p className="mt-8 text-ink/55">Loading services…</p>}
        {error && (
          <p role="status" className="mt-8 rounded-lg border border-ink/10 bg-white p-4 text-ink/65">
            {error}
          </p>
        )}
        {!loading && !error && services.length === 0 && (
          <p className="mt-8 rounded-lg border border-ink/10 bg-white p-4 text-ink/65">
            No services yet. Check back soon.
          </p>
        )}
        {!loading && !error && services.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 3).map((service) => (
              <ServiceCard key={service.service_id} s={service} />
            ))}
          </div>
        )}
      </section>

      {/* How it works, drawn as a tracking line */}
      <section className="rounded-2xl bg-ink px-6 py-12 text-white sm:px-10 lg:px-14">
        <h2 className="text-2xl font-black tracking-tight sm:text-3xl">How a repair moves</h2>
        <p className="mt-2 max-w-lg text-white/60">
          The same steps you’ll see on your tracking page.
        </p>

        <ol className="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          <div
            className="absolute left-[11px] top-3 h-[calc(100%-24px)] w-0.5 bg-white/15 md:left-3 md:right-3 md:top-[11px] md:h-0.5 md:w-auto"
            aria-hidden="true"
          />
          {stages.map((stage, i) => (
            <li key={stage.title} className="relative flex gap-4 md:block">
              <span
                className={`relative z-10 block h-6 w-6 shrink-0 rounded-full border-4 border-ink ${
                  i === stages.length - 1 ? "bg-amber-400" : "bg-white"
                }`}
                aria-hidden="true"
              />
              <div className="md:mt-5">
                <h3 className="font-extrabold">{stage.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-white/60">{stage.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Reviews */}
      <section>
        <SectionHeading
          title="What customers say"
          linkTo="/testimonials"
          linkLabel="All reviews"
        />
        <div className="mt-8">
          <TestimonialsSection limit={3} />
        </div>
      </section>

      {/* Closing bar */}
      <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border-2 border-ink px-6 py-8 sm:px-10 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Something broken right now?</h2>
          <p className="mt-1.5 text-ink/65">Send a repair request in a few minutes. No account needed.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/services"
            className="rounded-lg bg-amber-400 px-6 py-3.5 font-bold text-ink transition hover:bg-amber-500"
          >
            Find a repair
          </Link>
          <Link
            to="/become-provider"
            className="rounded-lg px-4 py-3.5 font-bold text-ink/70 transition hover:text-ink"
          >
            I run a repair shop
          </Link>
        </div>
      </section>
    </div>
  );
}