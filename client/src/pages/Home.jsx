import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiArrowUpRight, FiCheck, FiSearch } from "react-icons/fi";
import Stars from "../components/Stars";
import TestimonialsSection from "../components/TestimonialsSection";
import ServiceCard from "../components/ServiceCard";
import { HexIcon } from "../components/ui";
import { api } from "../lib/api";
import { categoryIcon } from "../lib/categoryIcons";
import { button, formatPrice, textLink } from "../lib/ui";

const stages = [
  { title: "Choose a service", text: "Pick what needs fixing, from phones to fridges to bicycles." },
  { title: "Compare shops", text: "See each local shop’s estimated price side by side." },
  { title: "Send an inquiry", text: "Name, phone and the problem. You get a reference number straight away." },
  { title: "Track it", text: "Follow it from pending to completed with your reference and phone number." },
];

function SectionHeading({ title, text, linkTo, linkLabel, dark = false }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className={`text-3xl font-bold sm:text-4xl ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
        {text && <p className={`mt-3 text-lg leading-7 ${dark ? "text-white/60" : "text-ink/60"}`}>{text}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className={`inline-flex items-center gap-1.5 text-sm ${textLink}`}>
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [summary, setSummary] = useState(null);
  const [area, setArea] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/services"), api("/categories")])
      .then(([s, c]) => {
        setServices(s);
        setCategories(c);
      })
      .catch(() => setError("Services could not be loaded. Refresh the page to try again."));
    api("/stats").then(setStats).catch(() => {});
    api("/reviews/summary").then(setSummary).catch(() => {});
  }, []);

  const popular = [...services]
    .sort((a, b) => b.provider_count - a.provider_count || a.service_name.localeCompare(b.service_name))
    .slice(0, 6);

  const ordered = [...categories].sort((a, b) => b.provider_count - a.provider_count);

  function search(e) {
    e.preventDefault();
    const query = new URLSearchParams();
    if (serviceId) query.set("service_id", serviceId);
    if (area.trim()) query.set("area", area.trim());
    navigate(`/providers${query.size ? `?${query}` : ""}`);
  }

  return (
    <div className="pb-24">
      <section className="relative -mt-19 bg-hive text-white">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_0%,rgb(255_176_0/0.32),transparent_70%)]" />
          <div className="absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_10%,black,transparent)]">
            <div className="comb-mask [--comb:rgb(255_176_0/0.16)]" />
          </div>
        </div>

        <div className={`relative mx-auto max-w-6xl px-4 pt-19 sm:px-6 ${stats ? "" : "pb-20"}`}>
          <div className="mx-auto max-w-3xl pt-14 text-center sm:pt-20">
           
            <h1 className="mt-7 text-[2.3rem] font-extrabold leading-[0.95] text-white sm:text-7xl lg:text-[5.25rem]">
              Broken today
              <br />
              Fixed by a local pro
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/65">
              Find a repair shop near you, compare what each one charges, and follow your repair until it’s ready to collect.
            </p>
          </div>

          <form
            onSubmit={search}
            className="mx-auto mt-10 grid max-w-3xl gap-1 rounded-[1.75rem] bg-white p-1.5 shadow-float sm:grid-cols-[1.2fr_1fr_auto] sm:rounded-full"
          >
            <label className="flex flex-col rounded-full px-6 py-3 text-left hover:bg-paper">
              <span className="text-xs font-semibold text-ink">What needs fixing</span>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="-ml-1 mt-0.5 w-full cursor-pointer truncate bg-transparent text-[15px] text-ink/75 outline-none"
              >
                <option value="">Any repair</option>
                {categories.map((c) => (
                  <optgroup key={c.category_id} label={c.category_name}>
                    {services
                      .filter((s) => s.category_id === c.category_id)
                      .map((s) => (
                        <option key={s.service_id} value={s.service_id}>{s.service_name}</option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="flex flex-col rounded-full px-6 py-3 text-left hover:bg-paper sm:border-l sm:border-line">
              <span className="text-xs font-semibold text-ink">Area or city</span>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Mirpur or Chattogram"
                className="mt-0.5 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink/40"
              />
            </label>
            <button type="submit" className={`${button("honey", "lg")} h-auto min-h-13 px-8`}>
              <FiSearch size={18} aria-hidden="true" />
              Find shops
            </button>
          </form>

          {popular.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="mr-1 text-sm text-white/55">Popular</span>
              {popular.slice(0, 4).map((s) => (
                <Link
                  key={s.service_id}
                  to={`/services/${s.service_id}`}
                  className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-medium text-white/85 hover:border-amber-400 hover:text-amber-400"
                >
                  {s.service_name}
                </Link>
              ))}
            </div>
          )}

          {stats && (
            <dl className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-y-8 border-t border-white/10 py-10 text-center sm:mt-20 sm:py-12 md:grid-cols-4">
              {[
                [stats.shops, "Verified shops"],
                [stats.services, "Repair services"],
                [stats.completed_repairs, "Repairs completed"],
                [stats.average_rating ?? "—", "Average rating"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dd className="font-display text-4xl font-bold tabular-nums text-amber-400">{value}</dd>
                  <dt className="mt-1 text-sm text-white/60">{label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 pt-24 sm:space-y-28 sm:px-6 sm:pt-28">
        <section>
          <SectionHeading
            title="Browse by category"
            text="Five kinds of repair, from the phone in your pocket to the sofa in your living room."
            linkTo="/services"
            linkLabel="All services"
          />
          {error && <p className="mt-6 text-ink/60">{error}</p>}
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
            {ordered.map((c, i) => {
              const featured = i === 0;
              return (
                <li key={c.category_id} className={featured ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""}>
                  <Link
                    to={`/services?category=${c.category_id}`}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 ${
                      featured
                        ? "min-h-64 bg-hive text-white"
                        : "border border-ink/5 bg-white shadow-card hover:border-ink/25"
                    }`}
                  >
                    {featured && <div className="comb-mask [--comb:rgb(255_176_0/0.09)]" />}
                    <div className="relative flex items-start justify-between gap-4">
                      <HexIcon icon={categoryIcon(c.category_name)} tone={featured ? "honey" : "soft"} size={featured ? "lg" : "md"} />
                      <FiArrowUpRight
                        size={22}
                        aria-hidden="true"
                        className={featured ? "text-white/40 group-hover:text-amber-400" : "text-ink/25 group-hover:text-ink"}
                      />
                    </div>
                    <div className={`relative ${featured ? "mt-auto pt-16" : "mt-6"}`}>
                      <h3 className={`font-bold ${featured ? "text-3xl" : "text-xl"}`}>{c.category_name}</h3>
                      <p className={`mt-1.5 text-sm leading-6 ${featured ? "text-white/60" : "text-ink/55"}`}>{c.description}</p>
                      <p className={`mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm ${featured ? "text-white/80" : "text-ink/70"}`}>
                        <span className="tabular-nums">{c.service_count} services</span>
                        <span className="tabular-nums">{Number(c.provider_count)} shops</span>
                        {c.starting_price !== null && (
                          <span className={`font-semibold tabular-nums ${featured ? "text-amber-400" : "text-ink"}`}>
                            from {formatPrice(c.starting_price)}
                          </span>
                        )}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="relative overflow-hidden rounded-[2rem] bg-white px-6 py-12 shadow-card sm:px-10 lg:px-14 lg:py-16">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">From broken to fixed in four steps</h2>
              <p className="mt-4 text-lg leading-7 text-ink/60">
                No account and no phone calls to ten shops. The last step is the same page you’ll use to check on your repair.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/request" className={button("honey", "lg")}>Send a repair inquiry</Link>
                <Link to="/track" className={button("secondary", "lg")}>Track an inquiry</Link>
              </div>
            </div>
            <ol className="relative">
              {stages.map((stage, i) => {
                const last = i === stages.length - 1;
                return (
                  <li key={stage.title} className="relative flex gap-5 pb-8 last:pb-0">
                    {!last && <span className="absolute left-6 top-12 h-[calc(100%-3rem)] w-px bg-line" aria-hidden="true" />}
                    <span
                      className={`hex flex h-12 w-12 shrink-0 items-center justify-center font-display text-lg font-bold ${
                        last ? "bg-amber-400 text-ink" : "bg-hive text-white"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="flex-1 rounded-2xl border border-line bg-paper/60 px-5 py-4">
                      <h3 className="text-lg font-semibold">{stage.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-ink/60">{stage.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {popular.length > 0 && (
          <section>
            <SectionHeading
              title="Most compared repairs"
              text="The repairs with the most shops to choose from, and the lowest listed price."
              linkTo="/services"
              linkLabel="Browse every service"
            />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((s) => (
                <ServiceCard key={s.service_id} s={s} />
              ))}
            </div>
          </section>
        )}

        <section className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-hive p-8 text-white sm:p-10">
            <div className="comb-mask [--comb:rgb(255_176_0/0.08)]" />
            <h2 className="relative text-3xl font-bold">What customers say</h2>
            {summary && summary.total > 0 ? (
              <div className="relative mt-8">
                <p className="flex items-end gap-3">
                  <span className="font-display text-7xl font-extrabold leading-none tabular-nums">{summary.average}</span>
                  <span className="pb-2 text-white/60">out of 5</span>
                </p>
                <Stars value={summary.average} className="mt-3 block text-xl" />
                <p className="mt-2 text-sm text-white/60">From {summary.total} reviews of completed repairs</p>
                <ul className="mt-6 space-y-2">
                  {summary.breakdown.map((b) => (
                    <li key={b.stars} className="flex items-center gap-3 text-sm">
                      <span className="w-12 shrink-0 text-white/70">{b.stars} {b.stars === 1 ? "star" : "stars"}</span>
                      <span className="h-2 flex-1 rounded-full bg-white/10" aria-hidden="true">
                        <span
                          className="block h-2 rounded-full bg-amber-400"
                          style={{ width: `${(b.total / summary.total) * 100}%` }}
                        />
                      </span>
                      <span className="w-6 shrink-0 text-right tabular-nums text-white/70">{b.total}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="relative mt-4 text-white/60">Reviews appear after repairs are completed.</p>
            )}
            <Link to="/testimonials" className="relative mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-amber-400 hover:text-amber-300">
              Read every review
              <FiArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <TestimonialsSection limit={4} className="grid gap-4 sm:grid-cols-2" />
        </section>

        <section className="relative overflow-hidden rounded-[2rem] bg-amber-100 px-6 py-12 sm:px-10 lg:px-14">
          <div className="comb-mask [--comb:rgb(154_100_0/0.12)]" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">Run a repair shop?</h2>
              <p className="mt-4 max-w-lg text-lg leading-7 text-ink/70">
                List your services and prices, and get inquiries from customers in your area. Every shop is reviewed by our team before it goes live.
              </p>
              <Link to="/become-provider" className={`${button("primary", "lg")} mt-8`}>
                Apply to list your shop
                <FiArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ul className="space-y-3">
              {[
                "Customers see your prices next to other shops",
                "Inquiries arrive with the customer’s phone and problem",
                "Reviews from completed repairs show on your listing",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 rounded-2xl bg-white/80 px-5 py-4 font-medium">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-amber-400">
                    <FiCheck size={15} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
