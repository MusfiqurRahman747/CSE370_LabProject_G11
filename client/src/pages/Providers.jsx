import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiArrowUpRight, FiMapPin, FiSearch, FiSliders, FiX } from "react-icons/fi";
import { TbLayoutGrid } from "react-icons/tb";
import { api } from "../lib/api";
import { categoryIcon } from "../lib/categoryIcons";
import ProviderCard from "../components/ProviderCard";
import { Field, HexIcon, LoadingRows, Notice } from "../components/ui";
import { button, buttonPrimary, buttonSecondary, formatPrice, inputClass } from "../lib/ui";

const SORTS = [
  { value: "", label: "Name" },
  { value: "price", label: "Lowest price" },
  { value: "rating", label: "Best rated" },
];

const PRICE_RANGES = [
  { label: "Under ৳1,000", min: "", max: "1000" },
  { label: "৳1,000 to ৳2,500", min: "1000", max: "2500" },
  { label: "Over ৳2,500", min: "2500", max: "" },
];

const FILTER_KEYS = ["q", "city", "area", "category_id", "service_id", "min_price", "max_price"];

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function Providers() {
  const [params, setParams] = useSearchParams();
  const get = (key) => params.get(key) ?? "";

  const [text, setText] = useState({ q: get("q"), area: get("area"), min_price: get("min_price"), max_price: get("max_price") });
  const debouncedText = useDebounced(text);

  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minuteOfDay] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    Promise.all([api("/providers/areas"), api("/categories"), api("/services")])
      .then(([a, c, s]) => {
        setAreas(a);
        setCategories(c);
        setServices(s);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(debouncedText)) {
          if (value.trim()) next.set(key, value.trim());
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  }, [debouncedText, setParams]);

  const queryString = useMemo(() => {
    const q = new URLSearchParams();
    for (const key of [...FILTER_KEYS, "sort"]) {
      const value = params.get(key);
      if (value) q.set(key, value);
    }
    return q.toString();
  }, [params]);

  useEffect(() => {
    let active = true;
    api(`/providers${queryString ? `?${queryString}` : ""}`)
      .then((rows) => {
        if (!active) return;
        setError("");
        setProviders(rows);
      })
      .catch((err) => active && setError(err.status === 400 ? "Check the price fields: use numbers only." : "Shops could not be loaded. Check that the server is running, then try again."))
      .finally(() => active && setLoadedKey(`${queryString}:${reloadKey}`));
    return () => {
      active = false;
    };
  }, [queryString, reloadKey]);
  const loading = loadedKey !== `${queryString}:${reloadKey}`;

  function setParam(key, value, reset = []) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    for (const r of reset) next.delete(r);
    setParams(next, { replace: true });
  }

  function clearAll() {
    setText({ q: "", area: "", min_price: "", max_price: "" });
    setParams(params.get("sort") ? { sort: params.get("sort") } : {}, { replace: true });
  }

  const city = get("city");
  const categoryId = get("category_id");
  const serviceId = get("service_id");
  const cities = [...new Set(areas.map((a) => a.city))];
  const areaOptions = areas.filter((a) => !city || a.city === city);
  const serviceOptions = services.filter((s) => !categoryId || String(s.category_id) === categoryId);
  const activeCount = FILTER_KEYS.filter((k) => params.get(k)).length;

  const setTextValue = (key, value) => setText((t) => ({ ...t, [key]: value }));
  const chooseCity = (value) => {
    setTextValue("area", "");
    setParam("city", value, ["area"]);
  };
  const choosePrice = (range) => setText((t) => ({ ...t, min_price: range.min, max_price: range.max }));

  const nameOf = (list, idKey, nameKey, id) => list.find((x) => String(x[idKey]) === id)?.[nameKey] ?? id;
  const chips = [
    get("q") && { key: "q", label: `“${get("q")}”`, text: true },
    city && { key: "city", label: city },
    get("area") && { key: "area", label: get("area"), text: true },
    categoryId && { key: "category_id", label: nameOf(categories, "category_id", "category_name", categoryId) },
    serviceId && { key: "service_id", label: nameOf(services, "service_id", "service_name", serviceId) },
    get("min_price") && { key: "min_price", label: `From ${formatPrice(get("min_price"))}`, text: true },
    get("max_price") && { key: "max_price", label: `Up to ${formatPrice(get("max_price"))}`, text: true },
  ].filter(Boolean);
  const removeChip = (chip) => {
    if (chip.text) setTextValue(chip.key, "");
    setParam(chip.key, "", chip.key === "category_id" ? ["service_id"] : []);
  };

  const pill = (active) =>
    `shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium ${active ? "bg-amber-400 text-ink" : "bg-white/5 text-white/75 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"}`;

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] bg-hive px-5 py-10 text-white sm:px-10 sm:py-12">
        <div className="absolute inset-0 bg-[radial-gradient(45%_80%_at_85%_0%,rgb(255_176_0/0.25),transparent_70%)]" aria-hidden="true" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden="true">
          <div className="comb-mask [--comb:rgb(255_176_0/0.12)]" />
        </div>
        <div className="relative">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Find a repair shop near you</h1>
              <p className="mt-3 text-lg text-white/65">Pick your city and area, then compare what each shop charges.</p>
            </div>
            <Link to="/become-provider" className={`${button("dark", "md")} self-start sm:self-auto`}>
              List your shop
              <FiArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="relative mt-8">
            <FiSearch size={20} aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              value={text.q}
              onChange={(e) => setTextValue("q", e.target.value)}
              placeholder="Shop name or repair, e.g. laptop"
              aria-label="Search shops"
              className="h-14 w-full rounded-full bg-white pl-13 pr-5 text-base text-ink shadow-float outline-none placeholder:text-ink/40 focus:ring-4 focus:ring-amber-400/60"
            />
          </div>

          <div className="-mx-5 mt-6 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="City">
            <span className="mr-1 shrink-0 text-sm text-white/55">City</span>
            <button type="button" onClick={() => chooseCity("")} aria-pressed={!city} className={pill(!city)}>Any city</button>
            {cities.map((c) => (
              <button key={c} type="button" onClick={() => chooseCity(c)} aria-pressed={city === c} className={pill(city === c)}>
                {c}
              </button>
            ))}
          </div>
          {areaOptions.length > 0 && (
            <div className="-mx-5 mt-3 flex items-center gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Area">
              <span className="mr-1 shrink-0 text-sm text-white/55">Area</span>
              {areaOptions.map((a) => {
                const active = text.area.trim().toLowerCase() === a.area_name.toLowerCase();
                return (
                  <button
                    key={`${a.city}-${a.area_name}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTextValue("area", active ? "" : a.area_name)}
                    className={`${pill(active)} inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap`}
                  >
                    <FiMapPin size={13} aria-hidden="true" />
                    {a.area_name}
                    <span className={`tabular-nums ${active ? "text-ink/60" : "text-white/40"}`}>{a.provider_count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-10">
        <aside className="min-w-0">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-controls="shop-filters"
            className={`${buttonSecondary} w-full lg:hidden`}
          >
            <FiSliders size={16} aria-hidden="true" />
            {filtersOpen ? "Hide filters" : `More filters${activeCount ? ` (${activeCount})` : ""}`}
          </button>
          <form
            id="shop-filters"
            onSubmit={(e) => e.preventDefault()}
            className={`${filtersOpen ? "mt-3" : "hidden"} space-y-6 lg:sticky lg:top-24 lg:mt-0 lg:block`}
            aria-label="Filter shops"
          >
            <fieldset>
              <legend className="px-2 text-sm font-semibold text-ink/60">Repair category</legend>
              <div className="mt-2 space-y-1">
                {[{ category_id: "", category_name: "All categories" }, ...categories].map((c) => {
                  const active = String(c.category_id) === categoryId;
                  return (
                    <button
                      key={c.category_id || "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setParam("category_id", String(c.category_id), ["service_id"])}
                      className={`flex w-full items-center gap-3 rounded-2xl py-2 pl-2 pr-3 text-left text-sm ${
                        active ? "bg-ink font-semibold text-white" : "text-ink/75 hover:bg-white hover:text-ink"
                      }`}
                    >
                      <HexIcon icon={c.category_id ? categoryIcon(c.category_name) : TbLayoutGrid} tone={active ? "honey" : "soft"} size="sm" />
                      {c.category_name}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-5 rounded-3xl border border-ink/5 bg-white p-5 shadow-card">
              <Field label="Service">
                <select value={serviceId} onChange={(e) => setParam("service_id", e.target.value)} className={inputClass}>
                  <option value="">All services</option>
                  {serviceOptions.map((s) => (
                    <option key={s.service_id} value={s.service_id}>{s.service_name}</option>
                  ))}
                </select>
              </Field>

              <fieldset className="border-t border-line pt-5">
                <legend className="float-left w-full text-sm font-medium">Estimated price</legend>
                <div className="clear-both flex flex-wrap gap-2 pt-3">
                  {PRICE_RANGES.map((r) => {
                    const active = text.min_price === r.min && text.max_price === r.max;
                    return (
                      <button
                        key={r.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() => choosePrice(active ? { min: "", max: "" } : r)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                          active ? "border-ink bg-ink text-white" : "border-line text-ink/70 hover:border-ink/40 hover:text-ink"
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field label="Min ৳">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={text.min_price}
                      onChange={(e) => setTextValue("min_price", e.target.value)}
                      placeholder="0"
                      className={inputClass}
                    />
                  </Field>
                  <Field label="Max ৳">
                    <input
                      type="number"
                      min="0"
                      inputMode="numeric"
                      value={text.max_price}
                      onChange={(e) => setTextValue("max_price", e.target.value)}
                      placeholder="Any"
                      className={inputClass}
                    />
                  </Field>
                </div>
              </fieldset>
            </div>
          </form>
        </aside>

        <section aria-label="Shops" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-xl font-bold" aria-live="polite">
              {loading ? "Searching…" : `${providers.length} ${providers.length === 1 ? "shop" : "shops"}`}
              {!loading && activeCount > 0 && <span className="font-sans text-base font-normal text-ink/55"> match your filters</span>}
            </p>
            <div className="flex rounded-full bg-white p-1 shadow-card" role="group" aria-label="Sort shops">
              {SORTS.map((o) => {
                const active = get("sort") === o.value;
                return (
                  <button
                    key={o.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setParam("sort", o.value)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${active ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => removeChip(chip)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 py-1.5 pl-3.5 pr-2.5 text-sm font-medium text-amber-900 hover:bg-amber-200"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label}
                  <FiX size={14} aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="px-2 text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
                Clear all
              </button>
            </div>
          )}

          <div className="mt-5">
            {loading && providers.length === 0 && <LoadingRows rows={3} />}

            {error && !loading && (
              <Notice
                tone="error"
                title="Shops could not be loaded"
                action={<button type="button" onClick={() => setReloadKey((k) => k + 1)} className={buttonPrimary}>Try again</button>}
              >
                {error}
              </Notice>
            )}

            {!loading && !error && providers.length === 0 && (
              <Notice
                title="No shops match these filters"
                action={activeCount > 0 && <button type="button" onClick={clearAll} className={buttonSecondary}>Clear filters</button>}
              >
                Try a nearby area, a wider price range, or another service.
              </Notice>
            )}

            {!error && providers.length > 0 && (
              <div className={`space-y-4 ${loading ? "opacity-60" : ""}`}>
                {providers.map((p) => (
                  <ProviderCard
                    key={p.provider_id}
                    p={p}
                    minuteOfDay={minuteOfDay}
                    serviceId={serviceId}
                    offersFiltered={Boolean(categoryId || serviceId || get("min_price") || get("max_price"))}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
