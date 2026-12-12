import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../lib/api";

const inputClass =
  "w-full rounded-xl border border-amber-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100";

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

function Field({ label, children, error }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-600">{error[0]}</span>}
    </label>
  );
}

export default function RequestForm() {
  const location = useLocation();
  const initialService = location.state?.service;
  const initialProvider = location.state?.provider;
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [form, setForm] = useState({
    ...emptyForm,
    service_id: initialService?.service_id ? String(initialService.service_id) : "",
    provider_id: initialProvider?.provider_id ? String(initialProvider.provider_id) : "",
  });
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [trackingId, setTrackingId] = useState("");

  useEffect(() => {
    Promise.all([api("/services"), api("/providers")])
      .then(([serviceList, providerList]) => {
        setServices(serviceList);
        setProviders(providerList);
      })
      .catch(() => setLoadError("Could not load the service and provider list. Please try again later."));
  }, []);

  const availableProviders = useMemo(
    () =>
      providers.filter((provider) =>
        provider.offers.some((offer) => String(offer.service_id) === form.service_id),
      ),
    [providers, form.service_id],
  );

  const selectedOffer = availableProviders
    .find((provider) => String(provider.provider_id) === form.provider_id)
    ?.offers.find((offer) => String(offer.service_id) === form.service_id);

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
      setTrackingId(result.tracking_id);
    } catch (error) {
      if (error.details) setErrors(error.details);
      else setSubmitError(error.message || "Could not submit your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (trackingId) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-amber-100 bg-white p-8 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl" aria-hidden="true">✓</span>
        <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.16em] text-emerald-700">Request received</p>
        <h1 className="mt-2 text-3xl font-black">Your repair is in motion</h1>
        <p className="mt-3 text-ink/65">Save this tracking ID to check your request status later.</p>
        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 font-mono text-xl font-black tracking-wider">{trackingId}</p>
        <Link
          to={`/track/${encodeURIComponent(trackingId)}`}
          className="mt-6 inline-flex rounded-xl bg-amber-400 px-6 py-3 font-bold hover:bg-amber-500"
        >
          Track your request
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/services" className="text-sm font-bold text-amber-700 hover:underline">← Browse services</Link>
      <div className="mt-5">
        <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">No account required</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Request a repair</h1>
        <p className="mt-2 text-ink/60">Share a few details so your chosen provider can help.</p>
      </div>

      {loadError ? (
        <p role="alert" className="mt-6 rounded-xl bg-white p-4 text-red-600">{loadError}</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-7 space-y-8 rounded-3xl border border-amber-100 bg-white p-5 shadow-sm sm:p-8">
          <section>
            <h2 className="text-lg font-extrabold">Your contact details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.name}>
                <input required minLength={2} name="name" value={form.name} onChange={updateField} className={inputClass} autoComplete="name" />
              </Field>
              <Field label="Phone number" error={errors.phone}>
                <input required minLength={6} name="phone" value={form.phone} onChange={updateField} className={inputClass} autoComplete="tel" />
              </Field>
              <Field label="Email address" error={errors.email}>
                <input required type="email" name="email" value={form.email} onChange={updateField} className={inputClass} autoComplete="email" />
              </Field>
              <Field label="City" error={errors.city}>
                <input name="city" value={form.city} onChange={updateField} className={inputClass} autoComplete="address-level2" />
              </Field>
              <Field label="Area" error={errors.area_name}>
                <input name="area_name" value={form.area_name} onChange={updateField} className={inputClass} />
              </Field>
              <Field label="Home address" error={errors.home_address}>
                <input required minLength={5} name="home_address" value={form.home_address} onChange={updateField} className={inputClass} autoComplete="street-address" />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-extrabold">What needs fixing?</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Service" error={errors.service_id}>
                <select required name="service_id" value={form.service_id} onChange={updateField} className={inputClass}>
                  <option value="">Choose a service</option>
                  {services.map((service) => (
                    <option key={service.service_id} value={service.service_id}>{service.service_name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Provider" error={errors.provider_id}>
                <select required name="provider_id" value={form.provider_id} onChange={updateField} className={inputClass} disabled={!form.service_id}>
                  <option value="">Choose a provider</option>
                  {availableProviders.map((provider) => (
                    <option key={provider.provider_id} value={provider.provider_id}>{provider.business_name}</option>
                  ))}
                </select>
              </Field>
            </div>
            {form.service_id && availableProviders.length === 0 && (
              <p className="mt-2 text-sm text-ink/55">No providers currently offer this service.</p>
            )}
            {selectedOffer && (
              <p className="mt-2 text-sm font-bold text-amber-700">
                Listed price: ৳{Number(selectedOffer.price).toLocaleString()}
              </p>
            )}
            <Field label="Describe the problem" error={errors.problem_description}>
              <textarea required minLength={5} name="problem_description" rows={4} value={form.problem_description} onChange={updateField} className={inputClass} placeholder="Tell us what happened and any details that may help..." />
            </Field>
          </section>

          <section>
            <h2 className="text-lg font-extrabold">Pickup and delivery</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="How will the item reach the provider?" error={errors.pickup_mode}>
                <select name="pickup_mode" value={form.pickup_mode} onChange={updateField} className={inputClass}>
                  <option value="self_dropoff">I will drop it off</option>
                  <option value="provider_pickup">Provider pickup</option>
                </select>
              </Field>
              <Field label="How would you like it returned?" error={errors.delivery_mode}>
                <select name="delivery_mode" value={form.delivery_mode} onChange={updateField} className={inputClass}>
                  <option value="self_pickup">I will pick it up</option>
                  <option value="home_delivery">Home delivery</option>
                </select>
              </Field>
            </div>
          </section>

          {submitError && <p role="alert" className="font-semibold text-red-600">{submitError}</p>}
          <button type="submit" disabled={submitting || !services.length || !providers.length} className="w-full rounded-xl bg-amber-400 py-3.5 font-extrabold transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Sending request..." : "Send repair request"}
          </button>
        </form>
      )}
    </div>
  );
}
