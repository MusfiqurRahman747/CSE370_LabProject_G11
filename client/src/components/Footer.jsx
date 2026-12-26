import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { Brand } from "./ui";

const groups = [
  {
    title: "Find a repair",
    links: [
      { to: "/services", label: "Services by category" },
      { to: "/providers", label: "Search shops by area" },
      { to: "/request", label: "Send a repair inquiry" },
      { to: "/track", label: "Track an inquiry" },
    ],
  },
  {
    title: "FixBee",
    links: [
      { to: "/about", label: "About" },
      { to: "/testimonials", label: "Customer reviews" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Repair shops",
    links: [
      { to: "/become-provider", label: "List your shop" },
      { to: "/provider", label: "Shop dashboard" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-hive text-white">
      <div className="comb-mask [--comb:rgb(255_176_0/0.06)]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 py-12 md:flex-row md:items-center">
          <p className="max-w-lg font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Something broken? Get it in front of a local pro today.
          </p>
          <Link
            to="/request"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-6 py-3.5 font-semibold text-ink hover:bg-amber-300"
          >
            Send a repair inquiry
            <FiArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Brand dark />
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/55">
              Local repair shops, their prices side by side, and a reference number to follow your repair.
            </p>
          </div>
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="font-sans text-sm font-semibold tracking-normal text-amber-400">{group.title}</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-white/65 hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} FixBee</p>
          <p>
            Support Sat–Thu, 9:00 AM–6:00 PM,{" "}
            <a href="mailto:support@fixbee.example" className="underline hover:text-white">support@fixbee.example</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
