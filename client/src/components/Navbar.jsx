import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiActivity, FiArrowUpRight, FiGrid, FiHome, FiInfo, FiMapPin, FiMessageCircle, FiStar } from "react-icons/fi";
import { Brand, HexIcon } from "./ui";

const links = [
  { to: "/", label: "Home", icon: FiHome, text: "Search repairs and shops", end: true },
  { to: "/services", label: "Services", icon: FiGrid, text: "Every repair, by category" },
  { to: "/providers", label: "Providers", icon: FiMapPin, text: "Shops near your area" },
  { to: "/track", label: "Track inquiry", icon: FiActivity, text: "Reference and phone number" },
  { to: "/about", label: "About", icon: FiInfo, text: "How FixBee works" },
  { to: "/testimonials", label: "Reviews", icon: FiStar, text: "What customers say" },
  { to: "/contact", label: "Contact", icon: FiMessageCircle, text: "Questions and help" },
];

function MenuGlyph({ open }) {
  const bar = "absolute right-0 h-[2.5px] rounded-full bg-amber-400";
  return (
    <span className="relative block h-3.5 w-5" aria-hidden="true">
      {open ? (
        <>
          <span className={`${bar} top-1/2 w-5 -translate-y-1/2 rotate-45`} />
          <span className={`${bar} top-1/2 w-5 -translate-y-1/2 -rotate-45`} />
        </>
      ) : (
        <>
          <span className={`${bar} top-0 w-5`} />
          <span className={`${bar} top-1/2 w-3.5 -translate-y-1/2`} />
          <span className={`${bar} bottom-0 w-2`} />
        </>
      )}
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [openedAt, setOpenedAt] = useState(pathname);
  const menuOpen = open && openedAt === pathname;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const toggle = () => {
    setOpenedAt(pathname);
    setOpen(!menuOpen);
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium ${
      isActive ? "bg-ink text-white" : "text-ink/65 hover:bg-paper hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="relative mx-auto max-w-6xl">
        <div className="flex h-16 items-center justify-between gap-4 rounded-full border border-ink/10 bg-white/95 pl-4 pr-2 shadow-float backdrop-blur sm:pl-5">
          <Link to="/" aria-label="FixBee home" className="shrink-0 rounded-full">
            <Brand />
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/request"
              className="hidden items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2.5 text-sm font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] hover:bg-amber-300 sm:inline-flex"
            >
              <span className="lg:hidden xl:inline">Send a repair inquiry</span>
              <span className="hidden lg:inline xl:hidden">Inquire</span>
              <FiArrowUpRight size={16} aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={toggle}
              className="flex h-12 items-center gap-3 rounded-full bg-ink pl-4 pr-4 text-sm font-semibold text-white hover:bg-hive-2 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              <MenuGlyph open={menuOpen} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-0 -z-10 cursor-default bg-ink/40 lg:hidden"
            />
            <nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl bg-hive p-3 text-white shadow-float lg:hidden"
            >
              <div className="comb-mask rounded-3xl [--comb:rgb(255_176_0/0.07)]" />
              <ul className="relative grid gap-1 sm:grid-cols-2">
                {links.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      end={link.end}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3.5 rounded-2xl p-3 ${isActive ? "bg-white/10" : "hover:bg-white/5"}`
                      }
                    >
                      <HexIcon icon={link.icon} tone="glass" size="md" />
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-semibold leading-tight">{link.label}</span>
                        <span className="block text-sm text-white/55">{link.text}</span>
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="relative mt-3 grid gap-2 border-t border-white/10 px-1 pt-4 pb-1 sm:grid-cols-2">
                <Link
                  to="/request"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 py-3 font-semibold text-ink"
                >
                  Send a repair inquiry
                  <FiArrowUpRight size={17} aria-hidden="true" />
                </Link>
                <Link
                  to="/become-provider"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center rounded-full border border-white/20 px-4 py-3 font-semibold text-white hover:border-white/50"
                >
                  List your repair shop
                </Link>
              </div>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
