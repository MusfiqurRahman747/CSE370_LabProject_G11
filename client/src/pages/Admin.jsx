import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiLock, FiMapPin } from "react-icons/fi";
import { adminApi, adminSession } from "../lib/api";
import StatusBadge from "../components/StatusBadge";
import { Brand } from "../components/ui";
import InquiriesTab from "../components/admin/InquiriesTab";
import ReportsTab from "../components/admin/ReportsTab";
import { button, formatDateTime, formatPrice, inputClass } from "../lib/ui";

function CodeGate({ onUnlock }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    adminSession.set(code.trim());
    try {
      await adminApi("/admin/verify", { method: "POST" });
      onUnlock();
    } catch (err) {
      adminSession.clear();
      setError(err.status === 429 ? err.message : "That admin code is not correct.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hive px-4">
      <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgb(255_176_0/0.28),transparent_70%)]" aria-hidden="true" />
      <div className="absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_30%,black,transparent)]" aria-hidden="true">
        <div className="comb-mask [--comb:rgb(255_176_0/0.14)]" />
      </div>
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-float">
        <Brand />
        <h1 className="mt-7 text-3xl font-bold">Management dashboard</h1>
        <p className="mt-1.5 text-sm text-ink/60">Enter the admin code to manage inquiries and see reports.</p>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-medium">Admin code</span>
          <input
            type="password"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={`${inputClass} font-mono tracking-wider`}
          />
        </label>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy || !code.trim()} className={`${button("honey", "lg")} mt-5 w-full`}>
          {busy ? "Checking…" : "Open dashboard"}
        </button>
        <Link to="/" className="mt-4 block text-center text-sm text-ink/55 hover:text-ink">
          Back to the website
        </Link>
      </form>
    </div>
  );
}

function ApplicationsTab() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminApi("/admin/applications")
      .then(setRows)
      .catch(() => setError("Shop applications could not be loaded."));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function decide(id, status) {
    await adminApi(`/admin/applications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  }

  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!rows) return <p className="text-sm text-ink/50">Loading…</p>;
  if (rows.length === 0) return <p className="text-sm text-ink/60">No shop applications yet.</p>;

  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {rows.map((a) => (
        <li key={a.provider_id} className="flex flex-col rounded-3xl border border-ink/5 bg-white shadow-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{a.business_name}</h3>
              <p className="text-sm text-ink/60">{a.name}, {a.phone}</p>
              <p className="text-sm text-ink/60">{a.email}</p>
            </div>
            <StatusBadge status={a.verification_status} />
          </div>
          <p className="mt-3 text-sm leading-6 text-ink/75">{a.description}</p>
          <div className="mt-3 space-y-1 text-sm text-ink/60">
            <p className="flex items-center gap-2"><FiMapPin size={14} aria-hidden="true" />{[a.office_address, a.area_name, a.city].filter(Boolean).join(", ")}</p>
            <p className="flex items-center gap-2"><FiClock size={14} aria-hidden="true" />{a.operating_hours}</p>
          </div>
          <ul className="mt-4 divide-y divide-line rounded-lg border border-line text-sm">
            {a.offers.map((o) => (
              <li key={o.service_id} className="flex justify-between px-3 py-2">
                <span>{o.service_name}</span>
                <span className="font-medium tabular-nums">{formatPrice(o.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex gap-2 pt-4">
            {a.verification_status !== "approved" && (
              <button onClick={() => decide(a.provider_id, "approved")} className={button("primary", "sm")}>
                Approve
              </button>
            )}
            {a.verification_status !== "rejected" && (
              <button onClick={() => decide(a.provider_id, "rejected")} className={button("danger", "sm")}>
                {a.verification_status === "approved" ? "Remove from directory" : "Reject"}
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function MessagesTab() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi("/admin/messages")
      .then(setRows)
      .catch(() => setError("Messages could not be loaded."));
  }, []);

  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!rows) return <p className="text-sm text-ink/50">Loading…</p>;
  if (rows.length === 0) return <p className="text-sm text-ink/60">No messages yet.</p>;

  return (
    <ul className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-card">
      {rows.map((m) => (
        <li key={m.message_id} className="border-b border-line p-5 last:border-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold">{m.subject || "No subject"}</h3>
            <time className="text-xs text-ink/45" dateTime={m.created_at}>{formatDateTime(m.created_at)}</time>
          </div>
          <p className="text-sm text-ink/60">
            {m.name}, <a href={`mailto:${m.email}`} className="underline hover:text-ink">{m.email}</a>
          </p>
          <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-ink/80">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}

const tabs = [
  { id: "inquiries", label: "Inquiries", title: "Repair inquiries", text: "Move each inquiry through its statuses. Every change is saved to its service history and shown to the customer." },
  { id: "reports", label: "Reports", title: "Service demand and pricing", text: "Totals, popular categories, shop demand, average prices and monthly demand." },
  { id: "applications", label: "Shop applications", title: "Shop applications", text: "Approve shops to list them in the directory." },
  { id: "messages", label: "Messages", title: "Contact messages", text: "Messages sent from the contact page." },
];

export default function Admin() {
  const hasStoredCode = Boolean(adminSession.get());
  const [checking, setChecking] = useState(hasStoredCode);
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState("inquiries");

  useEffect(() => {
    if (!hasStoredCode) return;
    adminApi("/admin/verify", { method: "POST" })
      .then(() => setUnlocked(true))
      .catch(() => adminSession.clear())
      .finally(() => setChecking(false));
  }, [hasStoredCode]);

  if (checking) return <p className="p-10 text-center text-sm text-ink/50">Loading…</p>;
  if (!unlocked) return <CodeGate onUnlock={() => setUnlocked(true)} />;

  const current = tabs.find((t) => t.id === tab);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="relative overflow-hidden bg-hive text-white">
        <div className="comb-mask [--comb:rgb(255_176_0/0.06)]" aria-hidden="true" />
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="FixBee website"><Brand dark /></Link>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-400">Management</span>
          </div>
          <button
            onClick={() => {
              adminSession.clear();
              setUnlocked(false);
            }}
            className={button("dark", "sm")}
          >
            <FiLock size={14} aria-hidden="true" />
            Lock
          </button>
        </div>
        <nav className="relative mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-4 sm:px-6" aria-label="Dashboard sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                tab === t.id ? "bg-amber-400 text-ink" : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">{current.title}</h1>
          <p className="mt-1 text-ink/60">{current.text}</p>
        </div>
        {tab === "inquiries" && <InquiriesTab request={adminApi} base="/admin" />}
        {tab === "reports" && <ReportsTab />}
        {tab === "applications" && <ApplicationsTab />}
        {tab === "messages" && <MessagesTab />}
      </main>
    </div>
  );
}
