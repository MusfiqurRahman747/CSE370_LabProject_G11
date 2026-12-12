import { useEffect, useState } from "react";
import { api } from "../lib/api";
import Stars from "./Stars";

export default function TestimonialsSection({ limit }) {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    api("/reviews")
      .then(setReviews)
      .catch(() => setReviews([]));
  }, []);

  if (reviews === null)
    return <p className="text-center text-ink/50">Loading reviews...</p>;
  if (reviews.length === 0) {
    return (
      <p className="text-center text-ink/50">
        No reviews yet. Be the first to share your experience!
      </p>
    );
  }

  const list = limit ? reviews.slice(0, limit) : reviews;

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {list.map((r) => (
        <figure
          key={r.review_id}
          className="flex flex-col rounded-2xl border border-amber-100 bg-white p-6 shadow-sm"
        >
          <Stars value={r.rating} className="text-xl" />
          <blockquote className="mt-3 flex-1 text-ink/80">
            “{r.feedback}”
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3 border-t border-amber-100 pt-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 font-black">
              {r.customer_name.charAt(0)}
            </span>
            <span className="text-sm">
              <span className="block font-extrabold">{r.customer_name}</span>
              <span className="text-ink/50">
                {r.service_name} · {r.business_name}
              </span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
