import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import StatusBadge from "../components/StatusBadge";
import { api } from "../lib/api";

/*
  Progress steps shown under the status.
  `match` holds the status values your API returns for each step (lowercase).
  Adjust these to your real statuses. If the current status matches none,
  the progress bar is simply hidden.
*/
const STAGES = [
  { label: "Received", match: ["pending", "received", "submitted", "new"] },
  { label: "Accepted", match: ["accepted", "confirmed", "approved"] },
  { label: "In repair", match: ["in_progress", "in progress", "repairing", "diagnosing", "processing"] },
  { label: "Ready", match: ["ready", "ready_for_pickup", "completed", "done", "delivered"] },
];

function stageIndex(status) {
  const value = String(status ?? "").trim().toLowerCase();
  return STAGES.findIndex((stage) => stage.match.includes(value));
}

const notFoundMessage = "We couldn’t find a request with that tracking ID. Check it and try again.";
const failedMessage = "We couldn’t check the status right now. Please try again in a moment.";

export default function Track() {
  const { trackingId: routeTrackingId } = useParams();
  return <TrackLookup key={routeTrackingId ?? "manual"} initialTrackingId={routeTrackingId ?? ""} />;
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-ink/50">{label}</dt>
      <dd className="mt-1 font-semibold text-ink">{children}</dd>
    </div>
  );
}

function Progress({ status }) {
  const current = stageIndex(status);
  if (current === -1) return null;

  return (
    <div className="mt-8">
      <div className="relative">
        <div className="absolute left-0 right-0 top-[9px] h-0.5 rounded-full bg-ink/10" aria-hidden="true" />
        <div
          className="absolute left-0 top-[9px] h-0.5 rounded-full bg-amber-400 transition-all duration-700 ease-out"
          style={{ width: `${(current / (STAGES.length - 1)) * 100}%` }}
          aria-hidden="true"
        />
        <ol className="relative flex justify-between">
          {STAGES.map((stage, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li
                key={stage.label}
                className={`flex flex-col ${
                  i === 0 ? "items-start" : i === STAGES.length - 1 ? "items-end" : "items-center"
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full ring-4 ring-white transition ${
                    active
                      ? "bg-amber-400 shadow-[0_0_0_6px_rgba(251,191,36,0.25)]"
                      : done
                      ? "bg-ink"
                      : "bg-ink/15"
                  }`}
                />
                <span
                  className={`mt-3 text-xs font-semibold sm:text-sm ${
                    done || active ? "text-ink" : "text-ink/40"
                  }`}
                >
                  {stage.label}
                </span>
                {active && <span className="sr-only">(current step)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function TrackLookup({ initialTrackingId }) {
  const [trackingId, setTrackingId] = useState(initialTrackingId);
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialTrackingId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!initialTrackingId) return undefined;
    let active = true;
    api(`/support/track/${encodeURIComponent(initialTrackingId)}`)
      .then((result) => {
        if (active) setRequest(result);
      })
      .catch((err) => {
        if (active) setError(err.status === 404 ? notFoundMessage : failedMessage);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialTrackingId]);

  async function lookup(id) {
    const value = id.trim();
    if (!value) {
      setError("Enter your tracking ID to check the status.");
      setRequest(null);
      return;
    }

    setLoading(true);
    setError("");
    setRequest(null);
    try {
      const result = await api(`/support/track/${encodeURIComponent(value)}`);
      setRequest(result);
    } catch (err) {
      setError(err.status === 404 ? notFoundMessage : failedMessage);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    lookup(trackingId);
  }

  return (
    <div className="mx-auto max-w-2xl pb-10 pt-2">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
          Track your repair
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-ink/60">
          Enter the tracking ID you got after sending your repair request.
        </p>
      </div>

      {/* Search */}
      <form
        onSubmit={onSubmit}
        className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg shadow-ink/5 ring-1 ring-ink/10 transition focus-within:ring-2 focus-within:ring-amber-400 sm:flex-row"
      >
        <label htmlFor="tracking-id" className="sr-only">
          Tracking ID
        </label>
        <input
          id="tracking-id"
          value={trackingId}
          onChange={(event) => setTrackingId(event.target.value)}
          placeholder="e.g. FB-123456"
          autoComplete="off"
          spellCheck="false"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-base tracking-wide text-ink outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-ink/35"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-ink px-6 py-3 font-bold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check status"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 ring-1 ring-red-100"
        >
          {error}
        </p>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="mt-6 animate-pulse rounded-3xl bg-white p-8 ring-1 ring-ink/10" aria-hidden="true">
          <div className="h-4 w-24 rounded bg-ink/10" />
          <div className="mt-3 h-6 w-40 rounded bg-ink/10" />
          <div className="mt-8 h-2 w-full rounded bg-ink/10" />
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="h-10 rounded bg-ink/5" />
            <div className="h-10 rounded bg-ink/5" />
          </div>
        </div>
      )}

      {/* Result */}
      {request && !loading && (
        <section
          className="mt-6 overflow-hidden rounded-3xl bg-white shadow-xl shadow-ink/5 ring-1 ring-ink/10"
          aria-live="polite"
        >
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-ink/50">Tracking ID</p>
                <p className="mt-1 font-mono text-xl font-bold tracking-wide text-ink">
                  {request.tracking_id ?? trackingId}
                </p>
              </div>
              <StatusBadge status={request.current_status} />
            </div>

            <Progress status={request.current_status} />
          </div>

          {(request.service_name || request.business_name || request.created_at) && (
            <dl className="grid gap-5 border-t border-ink/5 bg-stone-50/70 px-6 py-6 sm:grid-cols-3 sm:px-8">
              {request.service_name && <Detail label="Service">{request.service_name}</Detail>}
              {request.business_name && <Detail label="Provider">{request.business_name}</Detail>}
              {request.created_at && (
                <Detail label="Submitted">
                  {new Date(request.created_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </Detail>
              )}
            </dl>
          )}

          {request.problem_description && (
            <div className="border-t border-ink/5 px-6 py-6 sm:px-8">
              <p className="text-sm text-ink/50">Your issue</p>
              <p className="mt-2 leading-7 text-ink/80">{request.problem_description}</p>
            </div>
          )}
        </section>
      )}

      {/* Help */}
      <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl bg-amber-50 px-6 py-5 text-center ring-1 ring-amber-100 sm:flex-row sm:text-left">
        <div>
          <p className="font-bold text-ink">Lost your tracking ID or have a question?</p>
          <p className="text-sm text-ink/60">Our team can look it up for you.</p>
        </div>
        <Link
          to="/contact"
          className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-ink ring-1 ring-ink/10 transition hover:ring-amber-300"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}