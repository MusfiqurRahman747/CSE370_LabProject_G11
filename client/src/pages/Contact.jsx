import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

const contactDetails = [
  { title: "Email", value: "support@fixbee.example", href: "mailto:support@fixbee.example" },
  { title: "Phone", value: "+880 1XXX-XXXXXX", href: "tel:+8801XXXXXXXXX" },
  { title: "Office", value: "Your office address here" },
  { title: "Support hours", value: "Sat to Thu, 9:00 AM to 6:00 PM" },
];

const topics = ["A repair request", "Becoming a provider", "Feedback", "Something else"];

const emptyForm = { name: "", email: "", subject: "", message: "" };

function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-ink">
        {label}
        {hint && <span className="text-xs font-normal text-ink/40">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

const inputClass = (hasError) =>
  `w-full rounded-xl bg-white px-4 py-3 text-ink outline-none ring-1 transition placeholder:text-ink/35 focus:ring-2 ${
    hasError ? "ring-red-300 focus:ring-red-400" : "ring-ink/10 hover:ring-ink/20 focus:ring-amber-400"
  }`;

export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    setErrors({});
    try {
      await api("/contact", { method: "POST", body: JSON.stringify(form) });
      setForm(emptyForm);
      setStatus("sent");
    } catch (err) {
      if (err.details) setErrors(err.details);
      setStatus("error");
    }
  }

  return (
    <div className="pb-10 pt-2 sm:pt-4">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
          Get in touch
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink/60">
          Questions about a repair, feedback, or interested in joining as a provider? Send us a
          message and we’ll reply within one working day.
        </p>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: details */}
        <aside className="flex flex-col gap-6">
          <div className="rounded-3xl bg-ink p-8 text-white">
            <h2 className="text-xl font-extrabold">Contact details</h2>
            <p className="mt-2 text-sm text-white/55">Reach the FixBee team directly.</p>

            <dl className="mt-8 divide-y divide-white/10">
              {contactDetails.map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-sm text-white/50">{item.title}</dt>
                  <dd className="mt-1 font-semibold">
                    {item.href ? (
                      <a
                        href={item.href}
                        className="underline decoration-white/25 underline-offset-4 transition hover:decoration-amber-400"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-3xl bg-amber-50 p-8 ring-1 ring-amber-100">
            <h2 className="text-lg font-extrabold text-ink">Asking about a repair?</h2>
            <p className="mt-2 text-sm leading-6 text-ink/65">
              You can see its current status any time with your tracking ID, no need to wait for a
              reply.
            </p>
            <Link
              to="/track"
              className="mt-5 inline-flex rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85"
            >
              Track my request
            </Link>
          </div>
        </aside>

        {/* Right: form */}
        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-ink/5 ring-1 ring-ink/10 sm:p-10">
          {status === "sent" ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                <div className="h-3 w-6 -translate-y-0.5 -rotate-45 border-b-[3px] border-l-[3px] border-green-700" />
              </div>
              <h2 className="mt-6 text-2xl font-black text-ink">Message sent</h2>
              <p className="mt-2 max-w-sm text-ink/60">
                Thanks for reaching out. We’ll reply to your email within one working day.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-8 rounded-xl px-5 py-2.5 font-bold text-ink ring-1 ring-ink/15 transition hover:bg-stone-50"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6" noValidate>
              <div>
                <h2 className="text-xl font-extrabold text-ink">Send a message</h2>
                <p className="mt-1 text-sm text-ink/55">All fields except subject are required.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name" error={errors.name?.[0]}>
                  <input
                    name="name"
                    value={form.name}
                    onChange={set}
                    placeholder="Rahim Uddin"
                    autoComplete="name"
                    className={inputClass(errors.name)}
                  />
                </Field>
                <Field label="Email" error={errors.email?.[0]}>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={set}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputClass(errors.email)}
                  />
                </Field>
              </div>

              <Field label="Subject" hint="Optional" error={errors.subject?.[0]}>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={set}
                  placeholder="What is this about?"
                  className={inputClass(errors.subject)}
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setForm({ ...form, subject: topic })}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        form.subject === topic
                          ? "bg-ink text-white"
                          : "text-ink/60 ring-1 ring-ink/10 hover:text-ink hover:ring-amber-300"
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </Field>

              <Field
                label="Message"
                hint={`${form.message.length} characters`}
                error={errors.message?.[0]}
              >
                <textarea
                  name="message"
                  rows={6}
                  value={form.message}
                  onChange={set}
                  placeholder="Tell us how we can help. If it’s about a repair, include your tracking ID."
                  className={`${inputClass(errors.message)} resize-none`}
                />
              </Field>

              {status === "error" && !Object.keys(errors).length && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-100">
                  Your message couldn’t be sent. Check your connection and try again.
                </p>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-xl bg-ink py-3.5 font-bold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}