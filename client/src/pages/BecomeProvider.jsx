import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import { api } from "../lib/api";
import { categoryIcon } from "../lib/categoryIcons";
import { Field, HexIcon, Notice, PageHeader } from "../components/ui";
import { button, inputClass } from "../lib/ui";

const steps = [
  { title: "You apply", text: "Your details, hours and a price for each repair you do." },
  { title: "We review it", text: "The FixBee team checks the details before anything goes live." },
  { title: "You go live", text: "Your shop shows in search, categories and price comparisons." },
];

function FormSection({ number, title, text, children }) {
  return (
    <section className="rounded-3xl border border-ink/5 bg-white p-6 shadow-card sm:p-8">
      <div className="flex items-start gap-4">
        <span className="hex flex h-10 w-10 shrink-0 items-center justify-center bg-hive font-display font-bold text-amber-400" aria-hidden="true">
          {number}
        </span>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          {text && <p className="mt-1 text-sm leading-6 text-ink/60">{text}</p>}
        </div>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export default function BecomeProvider() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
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
    Promise.all([api("/services"), api("/categories")])
      .then(([s, c]) => {
        setServices(s);
        setCategories(c);
      })
      .catch(() => setSubmitError("Services could not be loaded. Refresh the page to try again."));
  }, []);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggle = (id) =>
    setSelected((prev) => {
      const next = { ...prev };
      if (id in next) delete next[id];
      else next[id] = "";
      return next;
    });

  const chosen = Object.keys(selected).length;

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSubmitError("");

    const offers = Object.entries(selected).map(([id, price]) => ({
      service_id: Number(id),
      price: Number(price),
    }));
    if (offers.length === 0 || offers.some((o) => !(o.price > 0))) {
      setSubmitError("Choose at least one service and enter a price for each one you chose.");
      return;
    }

    setSubmitting(true);
    try {
      await api("/providers/apply", {
        method: "POST",
        body: JSON.stringify({ ...form, offers }),
      });
      setDone(true);
      window.scrollTo(0, 0);
    } catch (err) {
      if (err.details) {
        setErrors(err.details);
        setSubmitError("Some details need fixing. Check the highlighted fields.");
      } else setSubmitError(err.message || "Your application could not be sent. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] bg-white p-10 text-center shadow-card sm:p-14">
        <span className="hex mx-auto flex h-16 w-16 items-center justify-center bg-amber-400" aria-hidden="true">
          <FiCheck size={28} />
        </span>
        <h1 className="mt-6 text-4xl font-bold">Application sent</h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-7 text-ink/65">
          The FixBee team will review your details. Once your shop is approved, it appears on the providers page and in price comparisons.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className={button("primary", "lg")}>Go to the home page</Link>
          <Link to="/providers" className={button("secondary", "lg")}>See listed shops</Link>
        </div>
      </div>
    );
  }

  const groups = categories
    .map((c) => ({ ...c, items: services.filter((s) => s.category_id === c.category_id) }))
    .filter((g) => g.items.length > 0);

  return (
    <div>
      <PageHeader
        title="List your repair shop"
        text="Tell us about your shop and what you charge. Customers nearby can then compare you and send inquiries."
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <form onSubmit={onSubmit} className="space-y-6" noValidate>
          <FormSection number="1" title="About you" text="So the FixBee team can reach you about your application.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                <input name="name" value={form.name} onChange={set} autoComplete="name" className={inputClass} />
              </Field>
              <Field label="Phone number" error={errors.phone}>
                <input name="phone" type="tel" value={form.phone} onChange={set} autoComplete="tel" placeholder="01XXXXXXXXX" className={inputClass} />
              </Field>
            </div>
            <Field label="Email" error={errors.email}>
              <input name="email" type="email" value={form.email} onChange={set} autoComplete="email" placeholder="name@example.com" className={inputClass} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Area" optional error={errors.area_name}>
                <input name="area_name" value={form.area_name} onChange={set} placeholder="e.g. Mirpur" className={inputClass} />
              </Field>
              <Field label="City" optional error={errors.city}>
                <input name="city" value={form.city} onChange={set} placeholder="e.g. Dhaka" className={inputClass} />
              </Field>
            </div>
          </FormSection>

          <FormSection number="2" title="Your shop" text="This is what customers see on your listing.">
            <Field label="Shop name" error={errors.business_name}>
              <input name="business_name" value={form.business_name} onChange={set} className={inputClass} />
            </Field>
            <Field label="Shop address" hint="Building, road or market, so customers can find you" error={errors.office_address}>
              <input name="office_address" value={form.office_address} onChange={set} autoComplete="street-address" className={inputClass} />
            </Field>
            <Field label="Opening hours" error={errors.operating_hours}>
              <input name="operating_hours" value={form.operating_hours} onChange={set} placeholder="e.g. 9:00 AM - 8:00 PM" className={inputClass} />
            </Field>
            <Field label="About your shop" hint="At least 10 characters. What you fix and how long you’ve been doing it." error={errors.description}>
              <textarea name="description" rows={4} value={form.description} onChange={set} className={inputClass} />
            </Field>
          </FormSection>

          <FormSection number="3" title="Repairs and prices" text="Choose each repair you do and set your usual price in taka. Customers see it as an estimate.">
            {errors.offers && <p className="text-sm text-red-700">{errors.offers[0]}</p>}
            {groups.map((g) => (
              <fieldset key={g.category_id}>
                <legend className="flex items-center gap-2.5 text-sm font-semibold">
                  <HexIcon icon={categoryIcon(g.category_name)} tone="soft" size="sm" />
                  {g.category_name}
                </legend>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {g.items.map((s) => {
                    const checked = s.service_id in selected;
                    return (
                      <div
                        key={s.service_id}
                        className={`rounded-2xl border p-3.5 ${checked ? "border-amber-400 bg-amber-50 ring-1 ring-amber-400" : "border-line hover:border-ink/25"}`}
                      >
                        <label className="flex cursor-pointer items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(s.service_id)}
                            className="h-5 w-5 shrink-0 accent-ink"
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">{s.service_name}</span>
                            {s.product_type && s.product_type !== s.category && (
                              <span className="block text-xs text-ink/50">{s.product_type}</span>
                            )}
                          </span>
                        </label>
                        {checked && (
                          <label className="mt-3 flex items-center gap-2">
                            <span className="text-sm text-ink/60">Your price</span>
                            <span className="relative flex-1">
                              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink/50">৳</span>
                              <input
                                type="number"
                                min="1"
                                inputMode="numeric"
                                aria-label={`Your price for ${s.service_name}`}
                                value={selected[s.service_id]}
                                onChange={(e) => setSelected({ ...selected, [s.service_id]: e.target.value })}
                                className={`${inputClass} py-2 pl-7`}
                              />
                            </span>
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </FormSection>

          {submitError && <Notice tone="error" title={submitError} />}

          <div className="flex flex-col items-stretch gap-4 rounded-3xl bg-hive p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <p className="text-sm text-white/70">
              {chosen ? `${chosen} ${chosen === 1 ? "repair" : "repairs"} chosen.` : "No repairs chosen yet."} We review every application before it goes live.
            </p>
            <button type="submit" disabled={submitting} className={button("honey", "lg")}>
              {submitting ? "Sending application…" : "Send application"}
            </button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-3xl bg-amber-400 p-6">
            <div className="comb-mask [--comb:rgb(28_25_19/0.08)]" />
            <span className="hex relative flex h-16 w-14 items-center justify-center bg-white" aria-hidden="true">
              <img src="/bee.png" alt="" className="h-10 w-auto" />
            </span>
            <h2 className="relative mt-4 text-xl font-bold">How listing works</h2>
            <ol className="relative mt-5 space-y-4">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold">{step.title}</span>
                    <span className="block text-sm leading-6 text-ink/70">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-4 px-2 text-sm leading-6 text-ink/60">
            Questions about listing? <Link to="/contact" className="font-semibold text-ink underline decoration-amber-400 decoration-2 underline-offset-4">Contact us</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
