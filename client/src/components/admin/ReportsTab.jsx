import { useEffect, useState } from "react";
import { adminApi } from "../../lib/api";
import { formatPrice } from "../../lib/ui";

const BAR = "bg-amber-600";

const monthName = (key, style = "short") => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", style === "short" ? { month: "short" } : { month: "long", year: "numeric" });
};

function niceMax(value) {
  if (value <= 5) return 5;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

function Panel({ title, text, action, children, className = "" }) {
  return (
    <section className={`rounded-3xl border border-ink/5 bg-white shadow-card ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {text && <p className="mt-0.5 text-sm text-ink/55">{text}</p>}
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className="bg-white px-5 py-4">
      <dt className="text-sm text-ink/55">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
      {note && <dd className="mt-0.5 text-xs text-ink/50">{note}</dd>}
    </div>
  );
}

function MonthlyChart({ months }) {
  const [active, setActive] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const max = niceMax(Math.max(...months.map((m) => m.inquiries), 1));
  const ticks = [0, max / 2, max];
  const total = months.reduce((a, m) => a + m.inquiries, 0);

  const toggle = (
    <button type="button" onClick={() => setAsTable((v) => !v)} className="text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
      {asTable ? "Show as chart" : "Show as table"}
    </button>
  );

  return (
    <Panel title="Monthly service demand" text={`${total} inquiries in the last 12 months`} action={toggle}>
      {asTable ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-ink/55">
              <th className="py-2 font-medium">Month</th>
              <th className="py-2 text-right font-medium">Inquiries</th>
              <th className="py-2 text-right font-medium">Completed</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className="border-b border-line last:border-0">
                <td className="py-2">{monthName(m.month, "long")}</td>
                <td className="py-2 text-right tabular-nums">{m.inquiries}</td>
                <td className="py-2 text-right tabular-nums">{m.completed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative pl-8">
          <div className="absolute left-0 right-0 top-0 bottom-6" aria-hidden="true">
            {ticks.map((t) => (
              <div key={t} className="absolute left-0 right-0 flex translate-y-1/2 items-center" style={{ bottom: `${(t / max) * 100}%` }}>
                <span className="w-7 pr-2 text-right text-xs tabular-nums text-ink/40">{t}</span>
                <span className={`h-px flex-1 ${t === 0 ? "bg-ink/25" : "bg-line"}`} />
              </div>
            ))}
          </div>

          <ol className="relative flex h-56 items-end gap-[2px] pb-6" aria-label="Inquiries per month">
            {months.map((m, i) => (
              <li key={m.month} className="relative flex h-full flex-1 flex-col justify-end">
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  aria-label={`${monthName(m.month, "long")}: ${m.inquiries} inquiries, ${m.completed} completed`}
                  className="flex h-full w-full items-end justify-center px-[10%] focus-visible:outline-offset-0"
                >
                  <span
                    className={`block w-full max-w-10 rounded-t ${BAR} ${active !== null && active !== i ? "opacity-40" : ""}`}
                    style={{ height: `${(m.inquiries / max) * 100}%`, minHeight: m.inquiries ? 4 : 0 }}
                  />
                </button>
                <span className="absolute -bottom-6 left-0 right-0 text-center text-xs text-ink/50" aria-hidden="true">
                  {monthName(m.month)}
                </span>
                {active === i && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-10 w-max rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-sm"
                    style={{ bottom: `calc(${(m.inquiries / max) * 100}% + 1.75rem)`, left: "50%", transform: `translateX(${i > 8 ? "-90%" : i < 3 ? "-10%" : "-50%"})` }}
                  >
                    <p className="font-semibold">{monthName(m.month, "long")}</p>
                    <p className="tabular-nums text-ink/70">{m.inquiries} inquiries</p>
                    <p className="tabular-nums text-ink/70">{m.completed} completed</p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </Panel>
  );
}

function BarList({ rows, labelKey, valueKey, note }) {
  const max = Math.max(...rows.map((r) => r[valueKey]), 1);
  return (
    <ol className="space-y-3.5">
      {rows.map((r) => (
        <li key={r[labelKey]}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{r[labelKey]}</span>
            <span className="tabular-nums text-ink/70">
              {r[valueKey]}
              {note && <span className="text-ink/45"> {note(r)}</span>}
            </span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-paper" aria-hidden="true">
            <div className={`h-2 rounded-full ${BAR}`} style={{ width: `${(r[valueKey] / max) * 100}%`, minWidth: r[valueKey] ? 4 : 0 }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function ProviderTable({ rows }) {
  const max = Math.max(...rows.map((r) => r.inquiries), 1);
  return (
    <div className="-mx-5 -mb-5 overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink/55">
            <th className="px-5 py-2.5 font-medium">Shop</th>
            <th className="w-[34%] px-5 py-2.5 font-medium">Inquiries</th>
            <th className="px-3 py-2.5 text-right font-medium">Completed</th>
            <th className="px-3 py-2.5 text-right font-medium">Rejected</th>
            <th className="px-3 py-2.5 text-right font-medium">Open</th>
            <th className="px-5 py-2.5 text-right font-medium">Completion rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.provider_id} className="border-b border-line last:border-0">
              <td className="px-5 py-3">
                <span className="block font-medium">{r.business_name}</span>
                <span className="text-ink/50">{[r.area_name, r.city].filter(Boolean).join(", ")}</span>
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="w-6 text-right tabular-nums">{r.inquiries}</span>
                  <div className="h-2 flex-1 rounded-full bg-paper" aria-hidden="true">
                    <div className={`h-2 rounded-full ${BAR}`} style={{ width: `${(r.inquiries / max) * 100}%`, minWidth: r.inquiries ? 4 : 0 }} />
                  </div>
                </div>
              </td>
              <td className="px-3 py-3 text-right tabular-nums">{r.completed}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.rejected}</td>
              <td className="px-3 py-3 text-right tabular-nums">{r.open_jobs}</td>
              <td className="px-5 py-3 text-right tabular-nums">{r.completion_rate === null ? "—" : `${r.completion_rate}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PriceTable({ rows }) {
  const categories = [...new Set(rows.map((r) => r.category))];
  return (
    <div className="-mx-5 -mb-5 overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink/55">
            <th className="px-5 py-2.5 font-medium">Service</th>
            <th className="px-3 py-2.5 text-right font-medium">Shops</th>
            <th className="px-3 py-2.5 text-right font-medium">Average</th>
            <th className="w-[30%] px-5 py-2.5 font-medium">Lowest to highest</th>
            <th className="px-5 py-2.5 text-right font-medium">Inquiries</th>
          </tr>
        </thead>
        {categories.map((c) => (
          <tbody key={c}>
            <tr className="border-b border-line bg-paper/60">
              <th colSpan={5} scope="colgroup" className="px-5 py-2 text-left text-xs font-semibold">{c}</th>
            </tr>
            {rows.filter((r) => r.category === c).map((r) => {
              const span = r.max_price - r.min_price;
              const pos = span ? ((r.avg_price - r.min_price) / span) * 100 : 50;
              return (
                <tr key={r.service_id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3 font-medium">{r.service_name}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{r.providers}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatPrice(r.avg_price)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 text-xs tabular-nums text-ink/55">
                      <span className="w-12 text-right">{formatPrice(r.min_price)}</span>
                      <div className="relative h-1.5 flex-1 rounded-full bg-paper" aria-hidden="true">
                        {span > 0 && <div className="absolute inset-y-0 left-0 right-0 rounded-full bg-amber-200" />}
                        <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-amber-600" style={{ left: `${pos}%` }} />
                      </div>
                      <span className="w-12">{formatPrice(r.max_price)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{r.inquiries}</td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

export default function ReportsTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi("/admin/reports")
      .then(setData)
      .catch(() => setError("Reports could not be loaded. Check that the server is running."));
  }, []);

  if (error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error}</p>;
  if (!data) return <p className="text-sm text-ink/50">Loading reports…</p>;

  const s = data.summary;
  const closed = s.completed + s.rejected;
  const open = s.pending + s.accepted + s.in_progress;

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-5">
        <Stat label="Total inquiries" value={s.total_inquiries} note={`${s.customers} customers`} />
        <Stat label="Last 30 days" value={s.last_30_days} />
        <Stat label="Open now" value={open} note={`${s.pending} waiting to be accepted`} />
        <Stat label="Completed" value={s.completed} note={closed ? `${Math.round((100 * s.completed) / closed)}% of closed inquiries` : undefined} />
        <Stat label="Value of completed repairs" value={formatPrice(s.completed_value)} note="Sum of estimated prices" />
      </dl>

      <MonthlyChart months={data.monthly} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Popular repair categories" text="Inquiries per category, with how many were completed">
          <BarList rows={data.categories} labelKey="category_name" valueKey="inquiries" note={(r) => `(${r.completed} completed)`} />
        </Panel>
        <Panel title="Most requested services" text="Top 5 by number of inquiries">
          {data.topServices.length ? (
            <BarList rows={data.topServices} labelKey="service_name" valueKey="inquiries" />
          ) : (
            <p className="text-sm text-ink/55">No inquiries yet.</p>
          )}
        </Panel>
      </div>

      <Panel title="Provider demand" text="Inquiries each shop has received. Completion rate counts completed out of completed and rejected.">
        <ProviderTable rows={data.providers} />
      </Panel>

      <Panel title="Average service prices" text="Estimated prices listed by approved shops">
        <PriceTable rows={data.prices} />
      </Panel>
    </div>
  );
}
