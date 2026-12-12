import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi, adminSession } from "../lib/api";
import StatusBadge from "../components/StatusBadge";

const STATUSES = [
  "pending",
  "accepted",
  "in_repair",
  "ready",
  "completed",
  "cancelled",
];

/* ---------- Code gate ---------- */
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
      setError(err.status === 429 ? err.message : "Invalid admin code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-amber-50 px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lg"
      >
        <img src="/logo.png" alt="FixBee" className="mx-auto h-14 w-auto rounded-lg" />
        <h1 className="mt-5 text-2xl font-black">Admin access</h1>
        <p className="mt-1 text-sm text-ink/60">
          Enter the 24-character admin code to continue.
        </p>
        <input
          type="password"
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Admin code"
          className="mt-5 w-full rounded-xl border border-gray-300 px-4 py-3 text-center font-mono tracking-wider outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
        />
        {error && <p className="mt-3 font-semibold text-red-600">{error}</p>}
        <button
          disabled={busy || !code.trim()}
          className="mt-5 w-full rounded-xl bg-amber-400 py-3 font-bold hover:bg-amber-500 disabled:opacity-60"
        >
          {busy ? "Checking..." : "Enter"}
        </button>
        <Link
          to="/"
          className="mt-4 inline-block text-sm text-ink/50 hover:underline"
        >
          ← Back to website
        </Link>
      </form>
    </div>
  );
}

/* ---------- Provider applications ---------- */
function ApplicationsTab() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminApi("/admin/applications")
      .then(setRows)
      .catch(() => setError("Could not load applications."));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function decide(id, status) {
    await adminApi(`/admin/applications/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!rows) return <p className="text-ink/50">Loading...</p>;
  if (rows.length === 0)
    return <p className="text-ink/50">No applications yet.</p>;

  return (
    <div className="space-y-4">
      {rows.map((a) => (
        <div
          key={a.provider_id}
          className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold">{a.business_name}</h3>
              <p className="text-sm text-ink/60">
                {a.name} · {a.phone} · {a.email}
              </p>
            </div>
            <StatusBadge status={a.verification_status} />
          </div>

          <p className="mt-3 text-sm text-ink/80">{a.description}</p>
          <p className="mt-2 text-sm text-ink/60">
            📍 {a.office_address} · 🕒 {a.operating_hours}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {a.offers.map((o) => (
              <span
                key={o.service_id}
                className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800"
              >
                {o.service_name} · ৳{Number(o.price).toLocaleString()}
              </span>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            {a.verification_status !== "approved" && (
              <button
                onClick={() => decide(a.provider_id, "approved")}
                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700"
              >
                Approve
              </button>
            )}
            {a.verification_status !== "rejected" && (
              <button
                onClick={() => decide(a.provider_id, "rejected")}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                {a.verification_status === "approved" ? "Revoke" : "Reject"}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Service requests ---------- */
function RequestRow({ r, onSaved }) {
  const [status, setStatus] = useState(r.current_status);
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await adminApi(`/admin/requests/${r.support_id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, remarks: remarks || undefined }),
      });
      setRemarks("");
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            to={`/track/${r.tracking_id}`}
            className="font-mono font-bold text-amber-600 hover:underline"
          >
            {r.tracking_id}
          </Link>
          <p className="font-extrabold">
            {r.service_name} · {r.business_name}
          </p>
          <p className="text-sm text-ink/60">
            {r.customer_name} · {r.customer_phone}
          </p>
        </div>
        <StatusBadge status={r.current_status} />
      </div>
      <p className="mt-2 text-sm text-ink/70">{r.problem_description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <input
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Remarks (optional)"
          className="min-w-48 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <button
          onClick={save}
          disabled={busy || status === r.current_status}
          className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold hover:bg-amber-500 disabled:opacity-50"
        >
          {busy ? "Saving..." : "Update"}
        </button>
      </div>
    </div>
  );
}

function RequestsTab() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminApi("/admin/requests")
      .then(setRows)
      .catch(() => setError("Could not load requests."));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!rows) return <p className="text-ink/50">Loading...</p>;
  if (rows.length === 0)
    return <p className="text-ink/50">No service requests yet.</p>;

  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <RequestRow key={r.support_id} r={r} onSaved={load} />
      ))}
    </div>
  );
}

/* ---------- Contact messages ---------- */
function MessagesTab() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi("/admin/messages")
      .then(setRows)
      .catch(() => setError("Could not load messages."));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!rows) return <p className="text-ink/50">Loading...</p>;
  if (rows.length === 0) return <p className="text-ink/50">No messages yet.</p>;

  return (
    <div className="space-y-4">
      {rows.map((m) => (
        <div
          key={m.message_id}
          className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-extrabold">{m.subject || "(no subject)"}</h3>
            <span className="text-xs text-ink/40">
              {new Date(m.created_at).toLocaleString()}
            </span>
          </div>
          <p className="text-sm text-ink/60">
            {m.name} ·{" "}
            <a
              href={`mailto:${m.email}`}
              className="text-amber-600 hover:underline"
            >
              {m.email}
            </a>
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">
            {m.message}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ---------- Page ---------- */
const tabs = [
  { id: "applications", label: "Provider applications" },
  { id: "requests", label: "Service requests" },
  { id: "messages", label: "Messages" },
];

export default function Admin() {
  const [checking, setChecking] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState("applications");

  // re-check a code that is already stored in this browser tab
  useEffect(() => {
    if (!adminSession.get()) {
      setChecking(false);
      return;
    }
    adminApi("/admin/verify", { method: "POST" })
      .then(() => setUnlocked(true))
      .catch(() => adminSession.clear())
      .finally(() => setChecking(false));
  }, []);

  if (checking)
    return <p className="p-10 text-center text-ink/50">Loading...</p>;
  if (!unlocked) return <CodeGate onUnlock={() => setUnlocked(true)} />;

  return (
    <div className="min-h-screen bg-amber-50 text-ink">
      <header className="border-b border-amber-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="FixBee" className="h-10 w-auto rounded-lg" />
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
              ADMIN
            </span>
          </div>
          <button
            onClick={() => {
              adminSession.clear();
              setUnlocked(false);
            }}
            className="rounded-lg border border-ink/20 px-4 py-2 text-sm font-bold hover:bg-amber-100"
          >
            Lock
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                tab === t.id
                  ? "bg-amber-400"
                  : "bg-white text-ink/70 hover:bg-amber-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "applications" && <ApplicationsTab />}
        {tab === "requests" && <RequestsTab />}
        {tab === "messages" && <MessagesTab />}
      </main>
    </div>
  );
}
