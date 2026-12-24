import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";
import { api } from "../lib/api";
import ServiceCard from "../components/ServiceCard";
import { HexIcon, LoadingRows, Notice, PageHeader } from "../components/ui";
import { TbLayoutGrid } from "react-icons/tb";
import { categoryIcon } from "../lib/categoryIcons";
import { button, buttonPrimary, buttonSecondary, formatPrice, inputClass } from "../lib/ui";

export default function Services() {
  const [params, setParams] = useSearchParams();
  const categoryId = params.get("category") ?? "";
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState(-1);
  const loading = loadedKey !== reloadKey;

  useEffect(() => {
    Promise.all([api("/categories"), api("/services")])
      .then(([categoryList, serviceList]) => {
        setError("");
        setCategories(categoryList);
        setServices(serviceList);
      })
      .catch(() => setError("Services could not be loaded. Check that the server is running, then try again."))
      .finally(() => setLoadedKey(reloadKey));
  }, [reloadKey]);

  const selectCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set("category", id);
    else next.delete("category");
    setParams(next, { replace: true });
  };

  const q = search.trim().toLowerCase();
  const matches = services.filter(
    (s) =>
      (!categoryId || String(s.category_id) === categoryId) &&
      (!q || [s.service_name, s.category, s.product_type, s.description].some((v) => v?.toLowerCase().includes(q))),
  );

  const visibleCategories = categories.filter(
    (c) => !categoryId || String(c.category_id) === categoryId,
  );
  const groups = visibleCategories
    .map((c) => ({ ...c, items: matches.filter((s) => s.category_id === c.category_id) }))
    .filter((g) => g.items.length > 0);

  const selected = categories.find((c) => String(c.category_id) === categoryId);

  return (
    <div>
      <PageHeader
        title="Repair services"
        text="Pick what needs fixing to see which local shops do it and what each one charges."
      >
        <Link to="/providers" className={button("dark", "md")}>Search shops by area</Link>
      </PageHeader>

      {error && !loading && (
        <div className="mt-8">
          <Notice
            tone="error"
            title="Services could not be loaded"
            action={<button type="button" onClick={() => setReloadKey((k) => k + 1)} className={buttonPrimary}>Try again</button>}
          >
            {error}
          </Notice>
        </div>
      )}

      {!error && (
        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <h2 className="px-2 font-sans text-sm font-semibold tracking-normal text-ink/60">Categories</h2>
            <nav aria-label="Service categories" className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible">
              {[{ category_id: "", category_name: "All categories", service_count: services.length }, ...categories].map((c) => {
                const active = String(c.category_id) === categoryId;
                return (
                  <button
                    key={c.category_id || "all"}
                    type="button"
                    onClick={() => selectCategory(String(c.category_id))}
                    aria-pressed={active}
                    className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-2xl py-2 pl-2 pr-3 text-left text-sm lg:w-full ${
                      active
                        ? "bg-ink font-semibold text-white"
                        : "border border-line bg-white text-ink/75 hover:text-ink lg:border-transparent lg:bg-transparent lg:hover:bg-white"
                    }`}
                  >
                    <HexIcon icon={c.category_id ? categoryIcon(c.category_name) : TbLayoutGrid} tone={active ? "honey" : "soft"} size="sm" />
                    <span className="flex-1">{c.category_name}</span>
                    <span className={`tabular-nums ${active ? "text-white/70" : "text-ink/40"}`}>{c.service_count}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0">
            <div className="relative">
              <FiSearch size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={selected ? `Search in ${selected.category_name}` : "Search services, e.g. screen, AC, puncture"}
                aria-label="Search services"
                className={`${inputClass} h-13 rounded-full pl-11 pr-11 shadow-card`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink/50 hover:bg-paper hover:text-ink"
                >
                  <FiX size={16} />
                </button>
              )}
            </div>

            {loading && <div className="mt-8"><LoadingRows rows={4} /></div>}

            {!loading && groups.length === 0 && (
              <div className="mt-8">
                <Notice
                  title="No services match"
                  action={
                    <button type="button" onClick={() => { setSearch(""); selectCategory(""); }} className={buttonSecondary}>
                      Show all services
                    </button>
                  }
                >
                  Try a shorter word, or look in another category.
                </Notice>
              </div>
            )}

            {!loading &&
              groups.map((g) => (
                <section key={g.category_id} className="mt-14 first:mt-8">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                    <div>
                      <h2 className="text-2xl font-bold">{g.category_name}</h2>
                      {g.description && <p className="mt-1 text-sm text-ink/55">{g.description}</p>}
                    </div>
                    <p className="rounded-full bg-white px-3.5 py-1.5 text-sm text-ink/60 shadow-card">
                      {Number(g.provider_count)} {Number(g.provider_count) === 1 ? "shop" : "shops"}
                      {g.starting_price !== null && <>, from <span className="font-semibold tabular-nums text-ink">{formatPrice(g.starting_price)}</span></>}
                    </p>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {g.items.map((s) => (
                      <ServiceCard key={s.service_id} s={s} showCategory={false} />
                    ))}
                  </div>
                </section>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
