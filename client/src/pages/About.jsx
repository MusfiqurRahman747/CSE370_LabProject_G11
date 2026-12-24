import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiActivity, FiArrowUpRight, FiCheck, FiTag, FiUserX, FiX } from "react-icons/fi";
import { api } from "../lib/api";
import { HexIcon } from "../components/ui";
import { button } from "../lib/ui";

const contrasts = [
  { before: "Asking around and hoping the price is fair", after: "Every shop’s estimated price, side by side" },
  { before: "Calling shop after shop to explain the problem", after: "One inquiry, with a reference number straight away" },
  { before: "No idea whether your repair has even started", after: "A status that moves from pending to completed" },
];

const promises = [
  { icon: FiTag, title: "Prices before you go", text: "Every shop lists an estimated price for each repair, so you can compare them before you leave home." },
  { icon: FiUserX, title: "No account to make", text: "Your name, phone number and the problem. That’s all a shop needs to get started." },
  { icon: FiActivity, title: "A status you can check", text: "Your reference number shows where the repair is, with every update the shop makes." },
];

const listing = [
  { title: "The shop applies", text: "Its address, hours, the repairs it does and what each one costs." },
  { title: "We review it", text: "The FixBee team checks the details before anything is shown." },
  { title: "It goes live", text: "Approved shops appear in search, categories and price comparisons." },
  { title: "It stays accountable", text: "Customers review completed jobs. Shops that fall short can be removed." },
];

const CELL = { w: 150, h: 170, dx: 137, dy: 134 };
const positions = [
  [0.5, 0], [1.5, 0],
  [0, 1], [1, 1], [2, 1],
  [0.5, 2], [1.5, 2],
];

function Hive({ stats }) {
  const cells = [
    [stats?.shops, "Verified shops"],
    [stats?.cities, stats?.cities === 1 ? "City" : "Cities"],
    [stats?.services, "Repair services"],
    null,
    [stats?.categories, "Categories"],
    [stats?.completed_repairs, "Repairs completed"],
    [stats?.average_rating, `Rating, ${stats?.reviews ?? "—"} reviews`],
  ];
  return (
    <>
      <div
        className="relative mx-auto hidden lg:block"
        style={{ width: CELL.dx * 2 + CELL.w, height: CELL.dy * 2 + CELL.h }}
      >
        {positions.map(([col, row], i) => {
          const cell = cells[i];
          return (
            <div
              key={i}
              className={`hex absolute flex flex-col items-center justify-center px-6 text-center ${
                cell ? "bg-white/[0.07] ring-1 ring-white/10" : "bg-amber-400"
              }`}
              style={{ left: col * CELL.dx, top: row * CELL.dy, width: CELL.w, height: CELL.h }}
            >
              {cell ? (
                <>
                  <span className="font-display text-4xl font-bold tabular-nums text-amber-400">{cell[0] ?? "—"}</span>
                  <span className="mt-1 text-xs leading-4 text-white/65">{cell[1]}</span>
                </>
              ) : (
                <img src="/bee.png" alt="" className="h-20 w-auto" />
              )}
            </div>
          );
        })}
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:hidden">
        {cells.filter(Boolean).map(([value, label]) => (
          <div key={label} className="rounded-2xl bg-white/[0.07] px-4 py-4 ring-1 ring-white/10">
            <dd className="font-display text-3xl font-bold tabular-nums text-amber-400">{value ?? "—"}</dd>
            <dt className="mt-1 text-xs text-white/65">{label}</dt>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function About() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api("/stats").then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="pb-24">
      <section className="relative -mt-19 overflow-hidden bg-hive pt-19 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(50%_70%_at_80%_30%,rgb(255_176_0/0.22),transparent_70%)]" aria-hidden="true" />
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black)]" aria-hidden="true">
          <div className="comb-mask [--comb:rgb(255_176_0/0.1)]" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-10 lg:py-24">
          <div className="max-w-xl">
            <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-6xl lg:text-7xl">
              Repair, made fair and clear
            </h1>
            <p className="mt-6 text-lg leading-8 text-white/70">
              FixBee helps you find a local shop that can fix what’s broken, see what it will cost before you go, and follow the repair until it’s done.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/services" className={button("honey", "lg")}>Browse repair services</Link>
              <Link to="/become-provider" className={button("dark", "lg")}>List your shop</Link>
            </div>
          </div>
          <Hive stats={stats} />
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-4 pt-24 sm:space-y-28 sm:px-6">
        <section>
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Why we built FixBee</h2>
            <p className="mt-3 text-lg leading-7 text-ink/60">
              Finding a repair shop used to mean guesswork. We put local shops, their prices and their reviews in one place.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-[2rem] border border-ink/5 bg-white p-7 shadow-card sm:p-9">
              <h3 className="text-xl font-bold text-ink/45">Before FixBee</h3>
              <ul className="mt-6 space-y-5">
                {contrasts.map((c) => (
                  <li key={c.before} className="flex gap-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-ink/40" aria-hidden="true">
                      <FiX size={15} />
                    </span>
                    <span className="text-lg leading-7 text-ink/55">{c.before}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative overflow-hidden rounded-[2rem] bg-amber-400 p-7 sm:p-9">
              <div className="comb-mask [--comb:rgb(28_25_19/0.07)]" />
              <h3 className="relative text-xl font-bold">With FixBee</h3>
              <ul className="relative mt-6 space-y-5">
                {contrasts.map((c) => (
                  <li key={c.after} className="flex gap-3.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-amber-400" aria-hidden="true">
                      <FiCheck size={15} />
                    </span>
                    <span className="text-lg font-medium leading-7">{c.after}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-bold sm:text-4xl">What you can count on</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {promises.map((p) => (
              <div key={p.title} className="rounded-3xl border border-ink/5 bg-white p-7 shadow-card">
                <HexIcon icon={p.icon} tone="dark" size="lg" />
                <h3 className="mt-6 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 leading-7 text-ink/60">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[2rem] bg-hive px-6 py-14 text-white sm:px-10 lg:px-14">
          <div className="comb-mask [--comb:rgb(255_176_0/0.06)]" aria-hidden="true" />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-bold sm:text-4xl">How a shop gets listed</h2>
            <p className="mt-3 text-lg text-white/60">No shop appears on FixBee until our team has reviewed it.</p>
          </div>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
            {listing.map((step, i) => (
              <li key={step.title} className="relative">
                {i < listing.length - 1 && (
                  <span className="absolute left-14 right-0 top-7 hidden h-px bg-white/15 md:block" aria-hidden="true" />
                )}
                <span
                  className={`hex relative flex h-14 w-12 items-center justify-center font-display text-lg font-bold ${
                    i === listing.length - 1 ? "bg-amber-400 text-ink" : "bg-white/10 text-amber-400"
                  }`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-white/60">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 border-y border-line py-14 md:grid-cols-2 md:gap-14">
          <div>
            <h2 className="font-sans text-sm font-semibold tracking-normal text-amber-700">Our mission</h2>
            <p className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.1rem]">
              Make repair easy, fair and clear for everyone, and help good local shops find the customers they deserve.
            </p>
          </div>
          <div>
            <h2 className="font-sans text-sm font-semibold tracking-normal text-amber-700">Where we’re going</h2>
            <p className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.1rem]">
              A trusted repair shop in every neighbourhood, so a broken device is a small problem, not a big one.
            </p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Link to="/request" className="group relative overflow-hidden rounded-[2rem] bg-amber-400 p-8 sm:p-10">
            <div className="comb-mask [--comb:rgb(28_25_19/0.07)]" />
            <div className="relative flex items-start justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">Something needs fixing</h2>
                <p className="mt-2 max-w-sm leading-7 text-ink/70">Compare shops near you and send an inquiry in a few minutes.</p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-amber-400 group-hover:bg-white group-hover:text-ink">
                <FiArrowUpRight size={22} aria-hidden="true" />
              </span>
            </div>
            <p className="relative mt-10 font-semibold">Send a repair inquiry</p>
          </Link>
          <Link to="/become-provider" className="group rounded-[2rem] border border-ink/5 bg-white p-8 shadow-card hover:border-ink/25 sm:p-10">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">You run a repair shop</h2>
                <p className="mt-2 max-w-sm leading-7 text-ink/60">List your services and prices, and get inquiries from customers nearby.</p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-paper text-ink group-hover:bg-ink group-hover:text-white">
                <FiArrowUpRight size={22} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-10 font-semibold">Apply to list your shop</p>
          </Link>
        </section>
      </div>
    </div>
  );
}
