import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiCheck, FiCopy } from "react-icons/fi";
import { api } from "../lib/api";
import { Field, Notice, PageHeader } from "../components/ui";
import { button, formatPrice, inputClass } from "../lib/ui";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  home_address: "",
  area_name: "",
  city: "",
  service_id: "",
  provider_id: "",
  problem_description: "",
  pickup_mode: "self_dropoff",
  delivery_mode: "self_pickup",
};

function Choice({ name, value, checked, onChange, title, text }) {
  return (
    <label className={`flex cursor-pointer gap-3 rounded-2xl border p-4 ${checked ? "border-amber-400 bg-amber-50 ring-1 ring-amber-400" : "border-line bg-white hover:border-ink/30"}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="mt-1 accent-ink" />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-sm text-ink/55">{text}</span>
      </span>
    </label>
  );
}

function Section({ number, title, children }) {
  return (
    <section className="border-t border-line pt-8 first:border-0 first:pt-0">
      <h2 className="flex items-center gap-3 text-xl font-bold">
        <span className="hex flex h-9 w-8 shrink-0 items-center justify-center bg-hive font-display text-sm text-amber-400" aria-hidden="true">
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Confirmation({ reference, phone }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(reference).then(() => setCopied(true)).catch(() => {});
  };
  return (
    <div className="mx-auto max-w-xl">
      <div className="hex flex h-16 w-14 items-center justify-center bg-amber-400 text-ink">
        <FiCheck size={26} aria-hidden="true" />
      </div>
      <h1 className="mt-6 text-4xl font-bold">Inquiry sent</h1>
      <p className="mt-3 text-lg leading-7 text-ink/60">
        The shop will review it and update the status. Save your reference number to check on it.
      </p>

      <div className="mt-8 rounded-3xl border border-ink/5 bg-white shadow-card">
        <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-t-3xl bg-hive p-6 text-white">
          <div className="comb-mask [--comb:rgb(255_176_0/0.1)]" />
          <div className="relative">
            <p className="text-sm text-white/60">Reference number</p>
            <p className="mt-1 font-mono text-3xl font-semibold tracking-wider text-amber-400">{reference}</p>
          </div>
          <button type="button" onClick={copy} className={`${button("honey", "md")} relative`}>
            {copied ? <FiCheck size={16} aria-hidden="true" /> : <FiCopy size={16} aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="border-t border-line px-5 py-4 text-sm leading-6 text-ink/60">
          To track it you need this number and the phone number you used, <span className="font-medium text-ink">{phone}</span>.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={`/track/${encodeURIComponent(reference)}`} className={button("primary", "lg")}>Track this inquiry</Link>
        <Link to="/services" className={button("secondary", "lg")}>Back to services</Link>
      </div>
    </div>
  );
}

export default function RequestForm() {
  const [params] = useSearchParams();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [form, setForm] = useState({
    ...emptyForm,
    service_id: params.get("service") ?? "",
    provider_id: params.get("provider") ?? "",
  });
  const [showOptional, setShowOptional] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");

  useEffect(() => {
    Promise.all([api("/services"), api("/providers")])
      .then(([serviceList, providerList]) => {
        setServices(serviceList);
        setProviders(providerList);
      })
      .catch(() => setLoadError("The list of services and shops could not be loaded. Check that the server is running, then reload the page."));
  }, []);

  const availableProviders = useMemo(
    () =>
      providers
        .map((p) => ({ ...p, offer: p.offers.find((o) => String(o.service_id) === form.service_id) }))
        .filter((p) => p.offer)
        .sort((a, b) => a.offer.price - b.offer.price),
    [providers, form.service_id],
  );

  const service = services.find((s) => String(s.service_id) === form.service_id);
  const provider = availableProviders.find((p) => String(p.provider_id) === form.provider_id);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "service_id" ? { provider_id: "" } : {}),
    }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setErrors({});
    setSubmitError("");
    setSubmitting(true);
    try {
      const result = await api("/support", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          service_id: Number(form.service_id),
          provider_id: Number(form.provider_id),
        }),
      });
      setReference(result.tracking_id);
      window.scrollTo(0, 0);
    } catch (error) {
      if (error.details) {
        setErrors({
          ...error.details,
          ...(form.service_id ? {} : { service_id: ["Choose a service"] }),
          ...(form.provider_id || !error.details.provider_id ? {} : { provider_id: ["Choose a shop"] }),
        });
        if (["email", "city", "area_name", "home_address"].some((k) => error.details[k])) setShowOptional(true);
        setSubmitError("Some details need fixing. Check the highlighted fields.");
      } else {
        setSubmitError(error.message || "The inquiry could not be sent. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) return <Confirmation reference={reference} phone={form.phone} />;

  return (
    <div>
      <PageHeader
        title="Send a repair inquiry"
        text="No account needed. Tell the shop what is wrong and you get a reference number to track it."
      />

      {loadError ? (
        <div className="mt-8"><Notice tone="error" title="The form could not be loaded">{loadError}</Notice></div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:gap-10">
          <form onSubmit={onSubmit} noValidate className="space-y-7 rounded-3xl border border-ink/5 bg-white shadow-card p-5 sm:p-8">
            <Section number="1" title="What needs fixing?">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Service" error={errors.service_id}>
                  <select required name="service_id" value={form.service_id} onChange={updateField} className={inputClass}>
                    <option value="">Choose a service</option>
                    {[...new Set(services.map((s) => s.category))].map((category) => (
                      <optgroup key={category} label={category}>
                        {services.filter((s) => s.category === category).map((s) => (
                          <option key={s.service_id} value={s.service_id}>{s.service_name}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Shop"
                  error={errors.provider_id}
                  hint={form.service_id && availableProviders.length === 0 ? "No shop offers this service yet." : undefined}
                >
                  <select required name="provider_id" value={form.provider_id} onChange={updateField} className={inputClass} disabled={!form.service_id || availableProviders.length === 0}>
                    <option value="">{form.service_id ? "Choose a shop" : "Choose a service first"}</option>
                    {availableProviders.map((p) => (
                      <option key={p.provider_id} value={p.provider_id}>
                        {p.business_name}, {formatPrice(p.offer.price)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Describe the problem" error={errors.problem_description} hint="What happened, the brand or model, and anything you've already tried.">
                <textarea required name="problem_description" rows={4} value={form.problem_description} onChange={updateField} className={inputClass} />
              </Field>
            </Section>

            <Section number="2" title="Your contact details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}>
                  <input required name="name" value={form.name} onChange={updateField} className={inputClass} autoComplete="name" />
                </Field>
                <Field label="Phone number" error={errors.phone} hint="You'll need it to track the inquiry.">
                  <input required type="tel" name="phone" value={form.phone} onChange={updateField} className={inputClass} autoComplete="tel" placeholder="01XXXXXXXXX" />
                </Field>
              </div>

              {!showOptional ? (
                <button type="button" onClick={() => setShowOptional(true)} className="text-sm font-medium text-ink/65 underline underline-offset-4 hover:text-ink">
                  Add email and address (optional)
                </button>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Email" optional error={errors.email}>
                    <input type="email" name="email" value={form.email} onChange={updateField} className={inputClass} autoComplete="email" />
                  </Field>
                  <Field label="City" optional error={errors.city}>
                    <input name="city" value={form.city} onChange={updateField} className={inputClass} autoComplete="address-level2" />
                  </Field>
                  <Field label="Area" optional error={errors.area_name}>
                    <input name="area_name" value={form.area_name} onChange={updateField} className={inputClass} />
                  </Field>
                  <Field label="Home address" optional error={errors.home_address} hint="Needed for pickup or home delivery.">
                    <input name="home_address" value={form.home_address} onChange={updateField} className={inputClass} autoComplete="street-address" />
                  </Field>
                </div>
              )}
            </Section>

            <Section number="3" title="Drop-off and return">
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice name="pickup_mode" value="self_dropoff" checked={form.pickup_mode === "self_dropoff"} onChange={updateField} title="I'll drop it off" text="Bring the item to the shop." />
                <Choice name="pickup_mode" value="provider_pickup" checked={form.pickup_mode === "provider_pickup"} onChange={updateField} title="Shop picks it up" text="The shop collects it from you." />
                <Choice name="delivery_mode" value="self_pickup" checked={form.delivery_mode === "self_pickup"} onChange={updateField} title="I'll collect it" text="Pick it up when it's ready." />
                <Choice name="delivery_mode" value="home_delivery" checked={form.delivery_mode === "home_delivery"} onChange={updateField} title="Deliver it home" text="The shop brings it back." />
              </div>
            </Section>

            {submitError && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{submitError}</p>}

            <button type="submit" disabled={submitting || !services.length} className={`${button("honey", "lg")} w-full`}>
              {submitting ? "Sending…" : "Send inquiry"}
            </button>
          </form>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl bg-hive text-white shadow-float">
              <div className="comb-mask [--comb:rgb(255_176_0/0.08)]" />
              <h2 className="relative border-b border-white/10 px-5 py-4 text-lg font-bold">Your inquiry</h2>
              <dl className="relative space-y-4 px-5 py-5 text-sm">
                <div>
                  <dt className="text-white/50">Service</dt>
                  <dd className="mt-0.5 font-semibold">{service ? service.service_name : "Not chosen yet"}</dd>
                </div>
                <div>
                  <dt className="text-white/50">Shop</dt>
                  <dd className="mt-0.5 font-semibold">
                    {provider ? provider.business_name : "Not chosen yet"}
                    {provider && <span className="block font-normal text-white/55">{[provider.area_name, provider.city].filter(Boolean).join(", ")}</span>}
                  </dd>
                </div>
                <div className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
                  <dt className="text-white/50">Estimated price</dt>
                  <dd className="mt-1 font-display text-3xl font-bold tabular-nums text-amber-400">{provider ? formatPrice(provider.offer.price) : "—"}</dd>
                </div>
              </dl>
              {service && (
                <Link to={`/services/${service.service_id}`} className="relative block border-t border-white/10 px-5 py-3.5 text-sm font-semibold text-white/75 hover:text-amber-400">
                  Compare prices for {service.service_name}
                </Link>
              )}
            </div>

            <ol className="mt-6 space-y-3 px-1 text-sm text-ink/60">
              {["You get a reference number right away.", "The shop accepts the inquiry and starts work.", "Check the status any time with your reference and phone number."].map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-semibold text-ink">{i + 1}</span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}
