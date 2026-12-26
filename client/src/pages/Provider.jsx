import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import { providerApi, providerSession } from "../lib/api";
import Stars from "../components/Stars";
import { Brand, Field } from "../components/ui";
import InquiriesTab from "../components/admin/InquiriesTab";
import { button, formatDateTime, inputClass, textLink } from "../lib/ui";

function ShopLogin({ onUnlock }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    providerSession.set({ name: name.trim(), phone: phone.trim() });
    try {
      onUnlock(await providerApi("/provider/verify", { method: "POST" }));
    } catch (err) {
      providerSession.clear();
      if (err.status === 401) setError("No shop matches this name and phone number. Enter them exactly as you did when you listed your shop.");
      else if (err.status === 403 || err.status === 429) setError(err.message);
      else setError("The dashboard could not be opened. Check that the server is running, then try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hive px-4">
      <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgb(255_176_0/0.28),transparent_70%)]" aria-hidden="true" />
      <div className="absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_30%,black,transparent)]" aria-hidden="true">
        <div className="comb-mask [--comb:rgb(255_176_0/0.14)]" />
      </div>
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-float">
        <Brand />
        <h1 className="mt-7 text-3xl font-bold">Shop dashboard</h1>
        <p className="mt-1.5 text-sm text-ink/60">Enter your shop name and phone number to see the inquiries sent to you.</p>
        <Field label="Shop name" className="mt-6">
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="organization" className={inputClass} />
        </Field>
        <Field label="Phone number" className="mt-4">
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="01XXXXXXXXX" className={inputClass} />
        </Field>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button disabled={busy || !name.trim() || !phone.trim()} className={`${button("honey", "lg")} mt-5 w-full`}>
          {busy ? "Checking…" : "Open dashboard"}
        </button>
        <p className="mt-5 text-center text-sm text-ink/60">
          Not listed yet? <Link to="/become-provider" className={textLink}>List your shop</Link>
        </p>
        <Link to="/" className="mt-4 block text-center text-sm text-ink/55 hover:text-ink">
          Back to the website
        </Link>
      </form>
    </div>
  );
}

function ReviewsTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    providerApi("/provider/reviews")
      .then(setData)
      .catch(() => setError("Reviews could not be loaded."));
  }, []);

  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!data) return <p className="text-sm text-ink/50">Loading reviews…</p>;
  if (data.reviews.length === 0) {
    return <p className="text-sm text-ink/60">No reviews yet. Customers can leave one from their tracking page once a repair is completed.</p>;
  }

  const { summary, reviews } = data;
  return (
    <div>
      <p className="flex flex-wrap items-center gap-3 text-ink/60">
        <span className="font-display text-3xl font-bold tabular-nums text-ink">{summary.average}</span>
        <Stars value={summary.average} className="text-xl" />
        From {summary.total} {summary.total === 1 ? "review" : "reviews"}
      </p>
      <ul className="mt-5 grid gap-4 lg:grid-cols-2">
        {reviews.map((r) => (
          <li key={r.review_id} className="flex flex-col rounded-3xl border border-ink/5 bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Stars value={r.rating} className="text-base" />
              <time dateTime={r.created_at} className="text-sm text-ink/45">{formatDateTime(r.created_at)}</time>
            </div>
            <p className="mt-3 flex-1 leading-7 text-ink/80">“{r.feedback}”</p>
            <p className="mt-4 border-t border-line pt-4 text-sm text-ink/55">
              <span className="font-semibold text-ink">{r.customer_name}</span>, {r.service_name}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const tabs = [
  { id: "inquiries", label: "Inquiries", title: "Repair inquiries", text: "Accept new inquiries and update each repair as you work on it. The customer sees every change." },
  { id: "reviews", label: "Reviews", title: "Customer reviews", text: "What customers said after you completed their repair." },
];

export default function Provider() {
  const hasStoredLogin = Boolean(providerSession.get());
  const [checking, setChecking] = useState(hasStoredLogin);
  const [shop, setShop] = useState(null);
  const [tab, setTab] = useState("inquiries");

  useEffect(() => {
    if (!hasStoredLogin) return;
    providerApi("/provider/verify", { method: "POST" })
      .then(setShop)
      .catch(() => providerSession.clear())
      .finally(() => setChecking(false));
  }, [hasStoredLogin]);

  if (checking) return <p className="p-10 text-center text-sm text-ink/50">Loading…</p>;
  if (!shop) return <ShopLogin onUnlock={setShop} />;

  const current = tabs.find((t) => t.id === tab);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="relative overflow-hidden bg-hive text-white">
        <div className="comb-mask [--comb:rgb(255_176_0/0.06)]" aria-hidden="true" />
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="FixBee website" className="shrink-0"><Brand dark /></Link>
            <span className="truncate rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-400">{shop.business_name}</span>
          </div>
          <button
            onClick={() => {
              providerSession.clear();
              setShop(null);
              setTab("inquiries");
            }}
            className={button("dark", "sm")}
          >
            <FiLogOut size={14} aria-hidden="true" />
            Log out
          </button>
        </div>
        <nav className="relative mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-4 sm:px-6" aria-label="Dashboard sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
                tab === t.id ? "bg-amber-400 text-ink" : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">{current.title}</h1>
          <p className="mt-1 text-ink/60">{current.text}</p>
        </div>
        {tab === "inquiries" && <InquiriesTab request={providerApi} base="/provider" showShop={false} />}
        {tab === "reviews" && <ReviewsTab />}
      </main>
    </div>
  );
}
