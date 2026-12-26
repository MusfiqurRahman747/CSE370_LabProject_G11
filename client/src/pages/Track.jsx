import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiCheck, FiCheckCircle, FiClock, FiPhone, FiSearch, FiThumbsUp, FiTool, FiXCircle } from "react-icons/fi";
import Stars from "../components/Stars";
import StatusBadge from "../components/StatusBadge";
import { api } from "../lib/api";
import { Field, HexIcon, Notice } from "../components/ui";
import { button, formatPrice, inputClass, statusLabel, textLink } from "../lib/ui";

const STEPS = ["pending", "accepted", "in_progress", "completed"];

const STEP_TEXT = {
  pending: "Waiting for the shop to accept",
  accepted: "The shop accepted your inquiry",
  in_progress: "The repair is being worked on",
  completed: "The repair is finished",
};

const GUIDE = [
  { status: "pending", icon: FiClock, text: "Sent to the shop. It hasn’t replied yet." },
  { status: "accepted", icon: FiThumbsUp, text: "The shop will take the job." },
  { status: "in_progress", icon: FiTool, text: "The repair is being worked on." },
  { status: "completed", icon: FiCheckCircle, text: "Done and ready to collect or deliver." },
  { status: "rejected", icon: FiXCircle, text: "The shop can’t take it. The reason is shown." },
];

const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function Progress({ status }) {
  if (status === "rejected") {
    return (
      <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        The shop could not take this repair. You can send an inquiry to another shop that offers the same service.
      </p>
    );
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-4" aria-label="Repair progress">
      {STEPS.map((step, i) => {
        const reached = i <= current;
        const done = i < current || (i === current && step === "completed");
        return (
          <li key={step} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                className={`absolute right-1/2 top-[18px] h-1 w-full -translate-y-1/2 ${i <= current ? "bg-amber-400" : "bg-line"}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`hex relative flex h-10 w-9 items-center justify-center font-display text-sm font-bold ${
                reached ? "bg-amber-400 text-ink" : "bg-paper text-ink/35"
              }`}
              aria-hidden="true"
            >
              {done ? <FiCheck size={16} /> : i + 1}
            </span>
            <span className={`mt-2.5 text-xs sm:text-sm ${reached ? "font-semibold text-ink" : "text-ink/45"}`}>
              {statusLabel(step)}
            </span>
            {i === current && <span className="sr-only">(current step)</span>}
          </li>
        );
      })}
    </ol>
  );
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-ink/50">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}

function ReviewForm({ inquiry, phone, onSaved }) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setErrors({});
    setError("");
    setBusy(true);
    try {
      await api("/reviews", {
        method: "POST",
        body: JSON.stringify({
          tracking_id: inquiry.tracking_id,
          phone,
          rating: rating || undefined,
          feedback: feedback.trim(),
        }),
      });
      onSaved({ rating, feedback: feedback.trim() });
    } catch (err) {
      if (err.details) setErrors(err.details);
      else setError(err.status && err.status < 500 ? err.message : "Your review could not be sent. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <h3 className="text-lg font-bold">How was the repair?</h3>
        <p className="mt-1 text-sm text-ink/60">Your name and review will be shown on the reviews page.</p>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((stars) => (
            <label
              key={stars}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-3xl leading-none hover:bg-amber-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink ${
                stars <= rating ? "text-amber-400" : "text-gray-300"
              }`}
            >
              <input
                type="radio"
                name="rating"
                value={stars}
                checked={rating === stars}
                onChange={() => {
                  setRating(stars);
                  setErrors((current) => ({ ...current, rating: undefined }));
                }}
                className="sr-only"
              />
              <span aria-hidden="true">★</span>
              <span className="sr-only">{stars} {stars === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
        {errors.rating && <p className="mt-1.5 text-sm text-red-700">{errors.rating[0]}</p>}
      </fieldset>
      <Field label="Your review" error={errors.feedback}>
        <textarea
          rows={3}
          maxLength={1000}
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            setErrors((current) => ({ ...current, feedback: undefined }));
          }}
          placeholder="How did the repair go, and how was the shop?"
          className={inputClass}
        />
      </Field>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className={button("honey", "md")}>
        {busy ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}

function SavedReview({ review }) {
  return (
    <div>
      <h3 className="text-lg font-bold">Your review</h3>
      <Stars value={review.rating} className="mt-2 block text-xl" />
      <p className="mt-2 leading-7 text-ink/80">“{review.feedback}”</p>
      <Link to="/testimonials" className={`${textLink} mt-3 inline-block text-sm`}>See all reviews</Link>
    </div>
  );
}

function Result({ r, phone, onReviewed }) {
  return (
    <section className="rounded-3xl border border-ink/5 bg-white shadow-card" aria-live="polite">
      <div className="border-b border-line p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="inline-flex rounded-full bg-paper px-3 py-1 font-mono text-sm tracking-wide text-ink/70">{r.tracking_id}</p>
            <h2 className="mt-3 text-2xl font-bold">{r.service_name} at {r.business_name}</h2>
            <p className="mt-1 text-sm text-ink/60">{STEP_TEXT[r.current_status] ?? statusLabel(r.current_status)}</p>
          </div>
          <StatusBadge status={r.current_status} />
        </div>
        <div className="mt-8"><Progress status={r.current_status} /></div>
      </div>

      {r.current_status === "completed" && (
        <div className="border-b border-line p-5 sm:p-6">
          {r.review ? <SavedReview review={r.review} /> : <ReviewForm inquiry={r} phone={phone} onSaved={onReviewed} />}
        </div>
      )}

      <dl className="grid gap-5 border-b border-line p-5 sm:grid-cols-3 sm:p-6">
        <Detail label="Estimated price"><span className="font-display text-xl tabular-nums">{formatPrice(r.price)}</span></Detail>
        <Detail label="Drop-off">{r.pickup_mode === "provider_pickup" ? "Shop picks it up" : "You drop it off"}</Detail>
        <Detail label="Return">{r.delivery_mode === "home_delivery" ? "Home delivery" : "You collect it"}</Detail>
        <div className="sm:col-span-3">
          <dt className="text-sm text-ink/50">Problem</dt>
          <dd className="mt-0.5 leading-7 text-ink/80">{r.problem_description}</dd>
        </div>
      </dl>

      <div className="p-5 sm:p-6">
        <h3 className="text-lg font-bold">Status history</h3>
        <ol className="mt-4">
          {[...r.history].reverse().map((h, i, list) => (
            <li key={`${h.changed_at}-${i}`} className="relative flex gap-4 pb-5 last:pb-0">
              {i < list.length - 1 && <span className="absolute left-[11px] top-7 h-[calc(100%-1.25rem)] w-0.5 bg-amber-100" aria-hidden="true" />}
              <span className={`hex relative mt-0.5 h-6 w-[22px] shrink-0 ${i === 0 ? "bg-amber-400" : "bg-amber-100"}`} aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">
                  {h.old_status ? `${statusLabel(h.old_status)} to ${statusLabel(h.new_status)}` : statusLabel(h.new_status)}
                </p>
                {h.remarks && <p className="text-sm text-ink/70">{h.remarks}</p>}
                <p className="text-sm text-ink/50">
                  <time dateTime={h.changed_at}>{formatDate(h.changed_at)}</time>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {r.provider_phone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-3xl border-t border-line bg-paper/60 px-5 py-4 text-sm sm:px-6">
          <span className="text-ink/60">Questions about the repair? Call the shop.</span>
          <a href={`tel:${r.provider_phone}`} className="inline-flex items-center gap-2 font-semibold hover:underline">
            <FiPhone size={14} aria-hidden="true" />
            {r.provider_phone}
          </a>
        </div>
      )}
    </section>
  );
}

export default function Track() {
  const { trackingId } = useParams();
  return <TrackLookup key={trackingId ?? "manual"} initialReference={trackingId ?? ""} />;
}

function TrackLookup({ initialReference }) {
  const [reference, setReference] = useState(initialReference);
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const fieldErrors = {};
    if (!reference.trim()) fieldErrors.tracking_id = ["Enter your reference number"];
    if (!phone.trim()) fieldErrors.phone = ["Enter the phone number you used"];
    setErrors(fieldErrors);
    setError("");
    if (Object.keys(fieldErrors).length) return;

    setLoading(true);
    setResult(null);
    try {
      const inquiry = await api("/support/track", {
        method: "POST",
        body: JSON.stringify({ tracking_id: reference.trim(), phone: phone.trim() }),
      });
      setResult({ inquiry, phone: phone.trim() });
    } catch (err) {
      if (err.details) setErrors(err.details);
      else if (err.status === 404) setError("No inquiry matches this reference and phone number. Check both and try again.");
      else if (err.status === 429) setError(err.message);
      else setError("The status could not be checked. Check that the server is running, then try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <section className="relative overflow-hidden rounded-[2rem] bg-hive px-5 py-10 text-white sm:px-10 sm:py-12">
        <div className="absolute inset-0 bg-[radial-gradient(45%_80%_at_85%_0%,rgb(255_176_0/0.25),transparent_70%)]" aria-hidden="true" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden="true">
          <div className="comb-mask [--comb:rgb(255_176_0/0.12)]" />
        </div>
        <div className="relative">
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Track your inquiry</h1>
          <p className="mt-3 max-w-xl text-lg text-white/65">
            Enter the reference number you got after sending your inquiry, and the phone number you used.
          </p>

          <form
            onSubmit={onSubmit}
            noValidate
            className="mt-8 grid gap-4 rounded-3xl bg-white p-5 text-ink shadow-float sm:grid-cols-[1fr_1fr_auto] sm:items-start sm:p-6"
          >
            <Field label="Reference number" error={errors.tracking_id}>
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
                placeholder="FB-XXXXXXXX"
                autoComplete="off"
                spellCheck="false"
                className={`${inputClass} font-mono tracking-wide placeholder:font-sans placeholder:tracking-normal`}
              />
            </Field>
            <Field label="Phone number" error={errors.phone}>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel" className={inputClass} />
            </Field>
            <button type="submit" disabled={loading} className={`${button("honey", "md")} sm:mt-[26px]`}>
              <FiSearch size={16} aria-hidden="true" />
              {loading ? "Checking…" : "Check status"}
            </button>
          </form>
        </div>
      </section>

      {error && (
        <div className="mt-6">
          <Notice tone="error" title={error} />
        </div>
      )}

      {result && (
        <div className="mt-8">
          <Result
            r={result.inquiry}
            phone={result.phone}
            onReviewed={(review) => setResult((current) => ({ ...current, inquiry: { ...current.inquiry, review } }))}
          />
        </div>
      )}

      {!result && (
        <>
          <section className="mt-12" aria-labelledby="statuses-title">
            <h2 id="statuses-title" className="text-2xl font-bold">What each status means</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {GUIDE.map((g) => (
                <li key={g.status} className="rounded-3xl border border-ink/5 bg-white p-5 shadow-card">
                  <HexIcon icon={g.icon} tone={g.status === "rejected" ? "soft" : g.status === "completed" ? "honey" : "dark"} size="sm" />
                  <p className="mt-4 font-semibold">{statusLabel(g.status)}</p>
                  <p className="mt-1 text-sm leading-6 text-ink/60">{g.text}</p>
                </li>
              ))}
            </ul>
          </section>
          <p className="mt-8 text-sm text-ink/60">
            Lost your reference number? <Link to="/contact" className={textLink}>Contact support</Link> with your phone number and we’ll look it up.
          </p>
        </>
      )}
    </div>
  );
}
