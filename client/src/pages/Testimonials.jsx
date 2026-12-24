import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Stars from "../components/Stars";
import { Notice, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { button } from "../lib/ui";

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" });

function Summary({ summary, rating, onRating }) {
  const max = Math.max(...summary.breakdown.map((b) => b.total), 1);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-hive p-6 text-white shadow-float">
      <div className="comb-mask [--comb:rgb(255_176_0/0.08)]" />
      <div className="relative">
      <p className="font-display text-7xl font-extrabold leading-none tabular-nums">{summary.average ?? "—"}</p>
      <Stars value={summary.average ?? 0} className="mt-3 block text-xl" />
      <p className="mt-1 text-sm text-white/55">
        From {summary.total} {summary.total === 1 ? "review" : "reviews"}
      </p>

      <fieldset className="mt-6 border-t border-white/10 pt-5">
        <legend className="sr-only">Show reviews by rating</legend>
        <ul className="space-y-1">
          {summary.breakdown.map((b) => {
            const active = rating === b.stars;
            return (
              <li key={b.stars}>
                <button
                  type="button"
                  onClick={() => onRating(active ? null : b.stars)}
                  disabled={!b.total}
                  aria-pressed={active}
                  aria-label={`${b.stars} stars: ${b.total} ${b.total === 1 ? "review" : "reviews"}`}
                  className={`grid w-full grid-cols-[3.25rem_1fr_2rem] items-center gap-3 rounded-xl px-2 py-2 text-sm disabled:cursor-default disabled:opacity-40 ${
                    active ? "bg-white/15 font-semibold" : "hover:bg-white/[0.07]"
                  }`}
                >
                  <span className="text-left">{b.stars} {b.stars === 1 ? "star" : "stars"}</span>
                  <span className="h-2 rounded-full bg-white/10" aria-hidden="true">
                    <span className="block h-2 rounded-full bg-amber-400" style={{ width: `${(b.total / max) * 100}%`, minWidth: b.total ? 4 : 0 }} />
                  </span>
                  <span className="text-right tabular-nums text-white/60">{b.total}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <p className="mt-5 text-sm leading-6 text-white/55">
        Only customers whose repair was completed can leave a review, so every review is tied to a real job.
      </p>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [summary, setSummary] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/reviews/summary").then(setSummary).catch(() => setError("Reviews could not be loaded."));
  }, []);

  useEffect(() => {
    let active = true;
    api(`/reviews${rating ? `?rating=${rating}` : ""}`)
      .then((r) => active && setReviews(r))
      .catch(() => active && setError("Reviews could not be loaded."));
    return () => {
      active = false;
    };
  }, [rating]);

  return (
    <div>
      <PageHeader
        title="Customer reviews"
        text="What people said after their repair was finished, about the shop and the job."
      >
        <Link to="/providers" className={button("dark", "md")}>Find a shop</Link>
      </PageHeader>

      {error ? (
        <div className="mt-8"><Notice tone="error" title="Reviews could not be loaded">Check that the server is running, then reload the page.</Notice></div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[300px_1fr] lg:gap-10">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            {summary ? <Summary summary={summary} rating={rating} onRating={setRating} /> : <div className="h-80 rounded-3xl bg-hive" />}
          </aside>

          <section aria-label="Reviews" className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl font-bold">
                {rating ? `${rating}-star reviews` : "All reviews"}
                {reviews && <span className="ml-2 font-sans text-base font-normal tabular-nums text-ink/50">{reviews.length}</span>}
              </h2>
              {rating && (
                <button type="button" onClick={() => setRating(null)} className="text-sm font-medium text-ink/60 underline underline-offset-4 hover:text-ink">
                  Show all ratings
                </button>
              )}
            </div>

            {!reviews && <p className="mt-4 text-sm text-ink/50">Loading reviews…</p>}
            {reviews && reviews.length === 0 && <p className="mt-4 text-sm text-ink/60">No reviews with this rating yet.</p>}
            {reviews && reviews.length > 0 && (
              <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                {reviews.map((r) => (
                  <li key={r.review_id} className="flex">
                    <article className="flex w-full flex-col rounded-3xl border border-ink/5 bg-white p-6 shadow-card">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Stars value={r.rating} className="text-base" />
                        <time dateTime={r.created_at} className="text-sm text-ink/45">{formatDate(r.created_at)}</time>
                      </div>
                      <p className="mt-4 flex-1 text-[17px] leading-7 text-ink/85">“{r.feedback}”</p>
                      <footer className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm">
                        <span className="hex flex h-10 w-9 shrink-0 items-center justify-center bg-amber-100 font-display font-bold text-amber-900" aria-hidden="true">
                          {r.customer_name?.charAt(0)}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-semibold">{r.customer_name}{r.city && <span className="font-normal text-ink/50">, {r.city}</span>}</span>
                          <span className="block text-ink/55">{r.service_name} at {r.business_name}</span>
                        </span>
                      </footer>
                    </article>
                  </li>
                ))}
              </ol>
            )}

            <div className="relative mt-8 flex flex-col gap-4 overflow-hidden rounded-3xl bg-amber-400 p-7 sm:flex-row sm:items-center sm:justify-between">
              <div className="comb-mask [--comb:rgb(28_25_19/0.07)]" />
              <div className="relative">
                <p className="font-display text-2xl font-bold">Need something fixed?</p>
                <p className="mt-1 text-ink/70">Compare shop prices and send an inquiry. No account needed.</p>
              </div>
              <Link to="/request" className={`${button("primary", "lg")} relative`}>Send a repair inquiry</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
