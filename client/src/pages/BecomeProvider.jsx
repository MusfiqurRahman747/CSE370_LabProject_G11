import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200";

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-ink/80">{label}</span>
      {children}
      {error && (
        <span className="mt-1 block text-sm text-red-600">{error[0]}</span>
      )}
    </label>
  );
}

export default function BecomeProvider() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    area_name: "",
    city: "",
    business_name: "",
    office_address: "",
    operating_hours: "",
    description: "",
  });
  const [selected, setSelected] = useState({});
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api("/services")
      .then(setServices)
      .catch(() => {});
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggle = (id) =>
    setSelected((prev) => {
      const next = { ...prev };
      if (id in next) delete next[id];
      else next[id] = "";
      return next;
    });

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSubmitError("");

    const offers = Object.entries(selected).map(([id, price]) => ({
      service_id: Number(id),
      price: Number(price),
    }));
    if (offers.length === 0 || offers.some((o) => !(o.price > 0))) {
      setSubmitError(
        "Select at least one service and enter a price for each selected service.",
      );
      return;
    }

    setSubmitting(true);
    try {
      await api("/providers/apply", {
        method: "POST",
        body: JSON.stringify({ ...form, offers }),
      });
      setDone(true);
    } catch (err) {
      if (err.details) setErrors(err.details);
      else
        setSubmitError(
          err.message || "Could not send your application. Please try again.",
        );
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center shadow-sm">
        <div className="text-6xl">🎉</div>
        <h1 className="mt-3 text-3xl font-black">Application received!</h1>
        <p className="mt-2 text-ink/70">
          Thank you for applying. The FixBee team will review your details and
          verify your account. Once approved, your business will appear on the
          providers page.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-amber-400 px-6 py-3 font-bold hover:bg-amber-500"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-black">
        Become a <span className="text-amber-400">provider</span>
      </h1>
      <p className="mt-1 text-ink/60">
        Tell us about you and your business. Our admin will verify your
        application before you are listed.
      </p>

      <form
        onSubmit={onSubmit}
        className="mt-6 space-y-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
      >
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold">1. About you</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={errors.name}>
              <input
                name="name"
                value={form.name}
                onChange={set}
                className={inputClass}
              />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input
                name="phone"
                value={form.phone}
                onChange={set}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Email" error={errors.email}>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={set}
              className={inputClass}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Area" error={errors.area_name}>
              <input
                name="area_name"
                value={form.area_name}
                onChange={set}
                className={inputClass}
              />
            </Field>
            <Field label="City" error={errors.city}>
              <input
                name="city"
                value={form.city}
                onChange={set}
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-extrabold">2. Your business</h2>
          <Field label="Business name" error={errors.business_name}>
            <input
              name="business_name"
              value={form.business_name}
              onChange={set}
              className={inputClass}
            />
          </Field>
          <Field label="Office address" error={errors.office_address}>
            <input
              name="office_address"
              value={form.office_address}
              onChange={set}
              className={inputClass}
            />
          </Field>
          <Field label="Operating hours" error={errors.operating_hours}>
            <input
              name="operating_hours"
              value={form.operating_hours}
              onChange={set}
              placeholder="e.g. 9:00 AM - 8:00 PM"
              className={inputClass}
            />
          </Field>
          <Field label="Describe your business" error={errors.description}>
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={set}
              className={inputClass}
            />
          </Field>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold">3. Services you offer</h2>
          <p className="text-sm text-ink/60">
            Tick each service you provide and set your price in ৳.
          </p>
          {errors.offers && (
            <p className="text-sm text-red-600">{errors.offers[0]}</p>
          )}
          {services.map((s) => {
            const checked = s.service_id in selected;
            return (
              <div
                key={s.service_id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                  checked ? "border-amber-400 bg-amber-50" : "border-gray-200"
                }`}
              >
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.service_id)}
                    className="h-5 w-5 accent-amber-400"
                  />
                  <span>
                    <span className="block font-bold">{s.service_name}</span>
                    <span className="text-xs text-ink/50">
                      {s.category} · {s.product_type}
                    </span>
                  </span>
                </label>
                {checked && (
                  <input
                    type="number"
                    min="1"
                    placeholder="Price ৳"
                    value={selected[s.service_id]}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        [s.service_id]: e.target.value,
                      })
                    }
                    className="w-32 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-amber-400"
                  />
                )}
              </div>
            );
          })}
        </section>

        {submitError && (
          <p className="font-semibold text-red-600">{submitError}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-amber-400 py-3 text-lg font-bold hover:bg-amber-500 disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Submit application"}
        </button>
      </form>
    </div>
  );
}
