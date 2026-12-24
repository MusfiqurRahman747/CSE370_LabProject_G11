import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiActivity, FiArrowRight, FiCheck, FiChevronDown, FiClock, FiMail, FiMapPin, FiMessageCircle, FiShoppingBag } from "react-icons/fi";
import { Field, HexIcon, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { button, inputClass } from "../lib/ui";

const routes = [
  {
    title: "Checking on a repair",
    text: "Your reference number and phone number show the latest status and every update.",
    to: "/track",
    label: "Track an inquiry",
    icon: FiActivity,
  },
  {
    title: "A question about the repair or its price",
    text: "The shop can answer fastest. Its phone number is on its listing and on your tracking page.",
    to: "/providers",
    label: "Find the shop",
    icon: FiMapPin,
  },
  {
    title: "Listing your repair shop",
    text: "Apply with your services and prices. We review every application before it goes live.",
    to: "/become-provider",
    label: "Apply to list your shop",
    icon: FiShoppingBag,
  },
];

const topics = ["A repair inquiry", "Listing my shop", "Feedback", "Something else"];

const faqs = [
  {
    q: "Do I need an account to send a repair inquiry?",
    a: "No. You only need your name, a phone number and a short description of the problem. You get a reference number straight away.",
  },
  {
    q: "Are the prices final?",
    a: "They are estimates listed by each shop. The shop confirms the final price after it has seen the item.",
  },
  {
    q: "I lost my reference number. What can I do?",
    a: "Send us a message with the phone number you used and the shop you chose, and we’ll find it for you.",
  },
  {
    q: "How are shops checked?",
    a: "Every shop applies with its address, hours and prices, and the FixBee team reviews it before it appears. Shops that fall short can be removed.",
  },
  {
    q: "Why was my inquiry rejected?",
    a: "The shop gives a reason when it rejects an inquiry. You’ll see it on your tracking page. You can send the same inquiry to another shop that offers the service.",
  },
];

const emptyForm = { name: "", email: "", subject: "", message: "" };

function validate(name, value) {
  const v = value.trim();
  if (name === "name" && v.length < 2) return "Enter your name";
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter an email address like name@example.com";
  if (name === "message" && v.length < 10) return "Write at least 10 characters so we can help";
  return "";
}

const FIELD_LABELS = { name: "Your name", email: "Email", subject: "Subject", message: "Message" };

export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const summaryRef = useRef(null);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validate(name, value) }));
  };
  const blur = (e) => {
    const { name, value } = e.target;
    setErrors((er) => ({ ...er, [name]: validate(name, value) }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const found = Object.fromEntries(
      ["name", "email", "message"].map((k) => [k, validate(k, form[k])]).filter(([, v]) => v),
    );
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setStatus("sending");
    try {
      await api("/contact", { method: "POST", body: JSON.stringify(form) });
      setForm(emptyForm);
      setStatus("sent");
    } catch (err) {
      if (err.details) {
        setErrors(Object.fromEntries(Object.entries(err.details).map(([k, v]) => [k, v[0]])));
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
      } else {
        setStatus("error");
      }
    }
  }

  const errorList = Object.entries(errors).filter(([, v]) => v);
  const fieldClass = (name) => `${inputClass} ${errors[name] ? "border-red-400" : ""}`;

  return (
    <div className="space-y-16">
      <PageHeader
        title="Contact FixBee"
        text="Most questions are answered faster below. If yours isn’t, send us a message and we’ll reply within one working day."
      />

      <section aria-labelledby="routes-title">
        <h2 id="routes-title" className="text-2xl font-bold">Faster answers first</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {routes.map((r) => (
            <Link
              key={r.title}
              to={r.to}
              className="group flex flex-col rounded-3xl border border-ink/5 bg-white p-6 shadow-card hover:border-ink/25"
            >
              <HexIcon icon={r.icon} tone="dark" size="md" />
              <h3 className="mt-5 text-lg font-bold">{r.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-ink/60">{r.text}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:text-amber-700">
                {r.label}
                <FiArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_300px] lg:gap-10" aria-labelledby="message-title">
        <div className="rounded-3xl border border-ink/5 bg-white shadow-card p-6 sm:p-8">
          {status === "sent" ? (
            <div className="py-10">
              <div className="hex flex h-14 w-12 items-center justify-center bg-amber-400 text-ink">
                <FiCheck size={22} aria-hidden="true" />
              </div>
              <h2 id="message-title" className="mt-5 text-2xl font-bold tracking-tight">Message sent</h2>
              <p className="mt-2 max-w-md leading-7 text-ink/60">We’ll reply to your email within one working day.</p>
              <button type="button" onClick={() => setStatus("idle")} className={`${button("secondary", "md")} mt-6`}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <div>
                <h2 id="message-title" className="flex items-center gap-3 text-2xl font-bold">
                  <HexIcon icon={FiMessageCircle} tone="honey" size="sm" />
                  Send a message
                </h2>
                <p className="mt-1 text-sm text-ink/55">If it’s about a repair, include your reference number.</p>
              </div>

              {errorList.length > 0 && (
                <div ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="error-title" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 outline-none">
                  <p id="error-title" className="font-semibold">Check {errorList.length === 1 ? "this field" : "these fields"}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {errorList.map(([k, v]) => (
                      <li key={k}><a href={`#contact-${k}`} className="underline">{FIELD_LABELS[k]}: {v}</a></li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name" error={errors.name || undefined}>
                  <input id="contact-name" name="name" value={form.name} onChange={update} onBlur={blur} autoComplete="name" aria-invalid={Boolean(errors.name)} className={fieldClass("name")} />
                </Field>
                <Field label="Email" error={errors.email || undefined}>
                  <input id="contact-email" name="email" type="email" value={form.email} onChange={update} onBlur={blur} autoComplete="email" aria-invalid={Boolean(errors.email)} className={fieldClass("email")} />
                </Field>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium">What is it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <label key={t} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-amber-300/80 ${form.subject === t ? "border-ink bg-ink text-white" : "border-line hover:border-ink/30"}`}>
                      <input type="radio" name="subject" value={t} checked={form.subject === t} onChange={update} className="sr-only" />
                      {t}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label="Message" error={errors.message || undefined} hint={`${form.message.trim().length} characters`}>
                <textarea id="contact-message" name="message" rows={6} value={form.message} onChange={update} onBlur={blur} aria-invalid={Boolean(errors.message)} className={`${fieldClass("message")} resize-y`} />
              </Field>

              {status === "error" && (
                <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  The message was not sent. Check your connection and try again. What you wrote is still here.
                </p>
              )}

              <button type="submit" disabled={status === "sending"} className={`${button("primary", "lg")} w-full sm:w-auto`}>
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>

        <aside className="relative self-start overflow-hidden rounded-3xl bg-hive p-6 text-sm text-white shadow-float">
          <div className="comb-mask [--comb:rgb(255_176_0/0.08)]" />
          <div className="relative space-y-6">
            <div className="flex gap-3.5">
              <HexIcon icon={FiMail} tone="glass" size="sm" />
              <div>
                <h2 className="font-sans text-sm font-semibold tracking-normal">Email</h2>
                <a href="mailto:support@fixbee.example" className="mt-1 block text-white/70 underline underline-offset-4 hover:text-amber-400">support@fixbee.example</a>
              </div>
            </div>
            <div className="flex gap-3.5 border-t border-white/10 pt-6">
              <HexIcon icon={FiClock} tone="glass" size="sm" />
              <div>
                <h2 className="font-sans text-sm font-semibold tracking-normal">Support hours</h2>
                <p className="mt-1 text-white/70">Saturday to Thursday</p>
                <p className="text-white/70">9:00 AM to 6:00 PM</p>
              </div>
            </div>
            <div className="flex gap-3.5 border-t border-white/10 pt-6">
              <HexIcon icon={FiMessageCircle} tone="glass" size="sm" />
              <div>
                <h2 className="font-sans text-sm font-semibold tracking-normal">Reply time</h2>
                <p className="mt-1 leading-6 text-white/70">Within one working day. Messages sent on Friday are answered on Saturday.</p>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-2xl font-bold">Common questions</h2>
        <div className="mt-5 divide-y divide-line rounded-3xl border border-ink/5 bg-white shadow-card">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper group-open:bg-amber-400"><FiChevronDown size={17} aria-hidden="true" className="group-open:rotate-180" /></span>
              </summary>
              <p className="max-w-3xl px-6 pb-6 leading-7 text-ink/65">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
