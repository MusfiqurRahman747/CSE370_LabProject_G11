import { useEffect, useState } from "react";
import { api } from "../lib/api";
import Stars from "./Stars";

export default function TestimonialsSection({ limit = 3, className = "grid gap-4 md:grid-cols-3" }) {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    api(`/reviews?limit=${limit}`)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [limit]);

  if (reviews === null) return <p className="text-ink/50">Loading reviews…</p>;
  if (reviews.length === 0) return <p className="text-ink/60">No reviews yet.</p>;

  return (
    <div className={className}>
      {reviews.map((r) => (
        <figure key={r.review_id} className="flex flex-col rounded-3xl border border-ink/5 bg-white p-6 shadow-card">
          <Stars value={r.rating} className="text-base" />
          <blockquote className="mt-3 flex-1 leading-7 text-ink/80">“{r.feedback}”</blockquote>
          <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm">
            <span className="hex flex h-10 w-10 shrink-0 items-center justify-center bg-amber-100 font-display font-bold text-amber-900" aria-hidden="true">
              {r.customer_name?.charAt(0)}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{r.customer_name}</span>
              <span className="block text-ink/55">{r.service_name} at {r.business_name}</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
