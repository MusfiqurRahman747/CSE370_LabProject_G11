import { useEffect, useState } from "react";
import { FiChevronDown, FiChevronRight, FiSearch } from "react-icons/fi";
import StatusBadge from "../StatusBadge";
import { NEXT_STATUS, STATUSES, button, formatDateTime, formatPrice, inputClass, statusLabel } from "../../lib/ui";

const ACTION_LABEL = {
  accepted: "Accept",
  in_progress: "Start repair",
  completed: "Mark completed",
  rejected: "Reject",
};

function History({ supportId, version, request, base }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    request(`${base}/requests/${supportId}/history`)
      .then((r) => active && setRows(r))
      .catch(() => active && setError("History could not be loaded."));
    return () => {
      active = false;
    };
  }, [supportId, version, request, base]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <p className="text-sm text-ink/50">Loading history…</p>;
  return (
    <ol>
      {rows.map((h, i) => (
        <li key={h.seq_no} className="relative flex gap-3 pb-4 last:pb-0">
          {i < rows.length - 1 && <span className="absolute left-[4.5px] top-3.5 h-full w-px bg-line" aria-hidden="true" />}
          <span className={`relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? "bg-ink" : "border-2 border-line bg-white"}`} aria-hidden="true" />
          <div className="text-sm">
            <p className="font-medium">
              {h.old_status ? `${statusLabel(h.old_status)} to ${statusLabel(h.new_status)}` : statusLabel(h.new_status)}
            </p>
            {h.remarks && <p className="text-ink/70">{h.remarks}</p>}
            <p className="text-ink/45"><time dateTime={h.changed_at}>{formatDateTime(h.changed_at)}</time></p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function UpdateStatus({ inquiry, onSaved, request, base }) {
  const next = NEXT_STATUS[inquiry.current_status] ?? [];
  const [choice, setChoice] = useState(next[0] ?? "");
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!next.length) {
    return (
      <p className="rounded-lg bg-paper px-4 py-3 text-sm text-ink/60">
        This inquiry is {statusLabel(inquiry.current_status).toLowerCase()}. Its status can no longer change.
      </p>
    );
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request(`${base}/requests/${inquiry.support_id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: choice, remarks: remarks.trim() || undefined }),
      });
      setRemarks("");
      onSaved();
    } catch (err) {
      setError(err.details?.remarks?.[0] ?? err.message ?? "The status could not be updated.");
    } finally {
      setBusy(false);
    }
  }

  const rejecting = choice === "rejected";
  return (
    <form onSubmit={save} className="space-y-3">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Move to</legend>
        <div className="flex flex-wrap gap-2">
          {next.map((s) => (
            <label
              key={s}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium ${
                choice === s ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/30"
              }`}
            >
              <input type="radio" name={`next-${inquiry.support_id}`} value={s} checked={choice === s} onChange={() => setChoice(s)} className="sr-only" />
              {ACTION_LABEL[s]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-1.5 flex justify-between text-sm font-medium">
          {rejecting ? "Reason for rejecting" : "Note for the customer"}
          {!rejecting && <span className="text-xs font-normal text-ink/45">Optional</span>}
        </span>
        <input
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          maxLength={255}
          placeholder={rejecting ? "e.g. Parts not available for this model" : "Shown on the tracking page"}
          className={inputClass}
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={busy || (rejecting && !remarks.trim())}
        className={`${button(rejecting ? "destructive" : "honey", "md")} self-start`}
      >
        {busy ? "Saving…" : `${ACTION_LABEL[choice]}`}
      </button>
    </form>
  );
}

function InquiryRow({ r, open, onToggle, onSaved, request, base, showShop }) {
  const [version, setVersion] = useState(0);
  return (
    <li className="border-b border-line last:border-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="grid w-full grid-cols-[auto_1fr_auto] items-start gap-3 px-4 py-4 text-left hover:bg-paper/60 md:grid-cols-[auto_150px_1.3fr_1fr_120px_150px] md:items-center md:gap-4"
      >
        <span className="mt-1 text-ink/40 md:mt-0">{open ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}</span>
        <span className="min-w-0 md:contents">
          <span className="block font-mono text-sm font-semibold">{r.tracking_id}</span>
          <span className="mt-1 block min-w-0 md:mt-0">
            <span className="block truncate text-sm font-medium">{r.service_name}</span>
            <span className="block truncate text-sm text-ink/55">{showShop ? r.business_name : r.category}</span>
          </span>
          <span className="mt-1 block min-w-0 md:mt-0">
            <span className="block truncate text-sm">{r.customer_name}</span>
            <span className="block text-sm text-ink/55">{r.customer_phone}</span>
          </span>
        </span>
        <span className="md:order-none"><StatusBadge status={r.current_status} /></span>
        <span className="col-start-2 text-sm text-ink/55 md:col-start-auto">
          <span className="md:hidden">Updated </span>
          {formatDateTime(r.last_updated ?? r.created_at)}
        </span>
      </button>

      {open && (
        <div className="grid gap-6 border-t border-line bg-paper/40 px-4 py-5 md:grid-cols-[1.2fr_1fr] md:px-12">
          <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-ink/50">Category</dt><dd className="font-medium">{r.category}</dd></div>
              <div><dt className="text-ink/50">Estimated price</dt><dd className="font-medium tabular-nums">{formatPrice(r.price)}</dd></div>
              <div><dt className="text-ink/50">Drop-off</dt><dd className="font-medium">{r.pickup_mode === "provider_pickup" ? "Shop picks it up" : "Customer drops off"}</dd></div>
              <div><dt className="text-ink/50">Return</dt><dd className="font-medium">{r.delivery_mode === "home_delivery" ? "Home delivery" : "Customer collects"}</dd></div>
              <div className="col-span-2"><dt className="text-ink/50">Problem</dt><dd className="leading-6">{r.problem_description}</dd></div>
              <div><dt className="text-ink/50">Received</dt><dd className="font-medium">{formatDateTime(r.created_at)}</dd></div>
            </dl>
            <UpdateStatus
              key={r.current_status}
              inquiry={r}
              request={request}
              base={base}
              onSaved={() => {
                setVersion((v) => v + 1);
                onSaved();
              }}
            />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">Service history</h3>
            <History supportId={r.support_id} version={`${version}-${r.update_count}`} request={request} base={base} />
          </div>
        </div>
      )}
    </li>
  );
}

export default function InquiriesTab({ request, base, showShop = true }) {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [limit, setLimit] = useState(25);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (query) params.set("q", query);
    request(`${base}/requests${params.size ? `?${params}` : ""}`)
      .then((d) => {
        if (!active) return;
        setError("");
        setData(d);
      })
      .catch(() => active && setError("Inquiries could not be loaded."));
    return () => {
      active = false;
    };
  }, [status, query, reloadKey, request, base]);

  const counts = data?.counts ?? {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = [{ id: "", label: "All", n: total }, ...STATUSES.map((s) => ({ id: s, label: statusLabel(s), n: counts[s] ?? 0 }))];

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-card" role="tablist" aria-label="Filter by status">
          {tabs.map((t) => (
            <button
              key={t.id || "all"}
              type="button"
              role="tab"
              aria-selected={status === t.id}
              onClick={() => {
                setStatus(t.id);
                setOpenId(null);
                setLimit(25);
              }}
              className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                status === t.id ? "bg-ink text-white" : "text-ink/60 hover:text-ink"
              }`}
            >
              {t.label}
              <span className={`tabular-nums ${status === t.id ? "text-white/70" : "text-ink/40"}`}>{t.n}</span>
            </button>
          ))}
        </div>
        <label className="relative lg:w-72">
          <span className="sr-only">Search inquiries</span>
          <FiSearch size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={showShop ? "Reference, customer, phone, shop" : "Reference, customer, phone"} className={`${inputClass} pl-9`} />
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-card">
        <div className="hidden grid-cols-[auto_150px_1.3fr_1fr_120px_150px] gap-4 border-b border-line bg-paper/60 px-4 py-2.5 text-xs font-medium text-ink/55 md:grid">
          <span className="w-4" />
          <span>Reference</span>
          <span>{showShop ? "Service and shop" : "Service"}</span>
          <span>Customer</span>
          <span>Status</span>
          <span>Last updated</span>
        </div>
        {error && <p role="alert" className="p-6 text-sm text-red-700">{error} <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="underline">Try again</button></p>}
        {!error && !data && <p className="p-6 text-sm text-ink/50">Loading inquiries…</p>}
        {!error && data && data.inquiries.length === 0 && (
          <p className="p-6 text-sm text-ink/60">
            {query || status ? "No inquiries match. Try another status or search." : "No inquiries yet. They appear here as soon as customers send them."}
          </p>
        )}
        {!error && data && data.inquiries.length > 0 && (
          <ol>
            {data.inquiries.slice(0, limit).map((r) => (
              <InquiryRow
                key={r.support_id}
                r={r}
                request={request}
                base={base}
                showShop={showShop}
                open={openId === r.support_id}
                onToggle={() => setOpenId((id) => (id === r.support_id ? null : r.support_id))}
                onSaved={() => setReloadKey((k) => k + 1)}
              />
            ))}
          </ol>
        )}
        {data && data.inquiries.length > limit && (
          <button
            type="button"
            onClick={() => setLimit((n) => n + 25)}
            className="w-full border-t border-line px-4 py-3 text-sm font-medium text-ink/65 hover:bg-paper/60 hover:text-ink"
          >
            Show more ({data.inquiries.length - limit} left)
          </button>
        )}
      </div>
    </div>
  );
}
