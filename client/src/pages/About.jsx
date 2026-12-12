import { Link } from "react-router-dom";
import { FaHandshake, FaSearchDollar, FaHome } from "react-icons/fa";

const values = [
  {
    icon: FaHandshake,
    title: "Trust first",
    text: "Every provider is verified by our team before customers can see them.",
  },
  {
    icon: FaSearchDollar,
    title: "Total transparency",
    text: "Clear prices and a live status history for every request.",
  },
  {
    icon: FaHome,
    title: "Made for home",
    text: "From phones to appliances, the things you rely on every day.",
  },
];

export default function About() {
  return (
    <div className="space-y-14 pb-10 pt-2 sm:pt-4">
      {/* Hero */}
      <section className="grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h1 className="text-4xl font-black tracking-[-0.02em] text-ink sm:text-5xl">
            About <span className="text-amber-400">FixBee</span>
          </h1>
          <p className="mt-5 text-lg leading-8 text-ink/60">
            FixBee is a multi-vendor repair marketplace. We connect people who need something fixed
            with skilled local providers, and keep the whole journey simple, from the first request
            to the final handover.
          </p>
          <p className="mt-4 leading-7 text-ink/60">
            Finding a reliable repair shop shouldn’t mean guessing. With FixBee you compare
            providers, see prices up front, and follow every step of your repair with a tracking ID,
            no account needed.
          </p>
        </div>

        <div className="mx-auto flex h-72 w-72 items-center justify-center overflow-hidden rounded-full bg-amber-100 ring-1 ring-amber-200 sm:h-80 sm:w-80">
          <img src="/bee.png" alt="FixBee repair bee mascot" className="h-full w-full object-cover" />
        </div>
      </section>

      {/* Mission & vision */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-ink p-8 text-white sm:p-10">
          <span className="text-sm font-semibold uppercase tracking-wider text-amber-400">
            Our mission
          </span>
          <h2 className="mt-3 text-2xl font-black">Repair that is easy, fair and transparent</h2>
          <p className="mt-3 leading-7 text-white/60">
            To make home and gadget repair easy, fair and transparent for everyone, while giving
            local repair experts a simple way to find customers.
          </p>
        </div>

        <div className="rounded-3xl bg-ink p-8 text-white sm:p-10">
          <span className="text-sm font-semibold uppercase tracking-wider text-amber-400">
            Our vision
          </span>
          <h2 className="mt-3 text-2xl font-black">A trusted provider in every neighbourhood</h2>
          <p className="mt-3 leading-7 text-white/60">
            A trusted network of verified providers in every neighbourhood, so a broken device is a
            small inconvenience, not a big problem.
          </p>
        </div>
      </section>

      {/* Values */}
      <section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-black tracking-[-0.02em] text-ink sm:text-4xl">
            What we stand for
          </h2>
          <p className="mt-3 text-ink/60">The principles behind every repair on FixBee.</p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="rounded-3xl bg-white p-8 text-center shadow-xl shadow-ink/5 ring-1 ring-ink/10 transition hover:-translate-y-1 hover:ring-amber-300"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <Icon size={26} aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink/60">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      
    </div>
  );
}