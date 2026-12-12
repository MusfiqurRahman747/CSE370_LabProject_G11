import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/services", label: "Services" },
  { to: "/providers", label: "Providers" },
  { to: "/about", label: "About" },
  { to: "/testimonials", label: "Reviews" },
  { to: "/contact", label: "Contact" },
  { to: "/track", label: "Track request" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const desktopLinkClass = ({ isActive }) =>
    `relative rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-300 ease-out
     focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
     ${
       isActive
         ? "bg-white text-ink shadow-sm ring-1 ring-amber-200/70"
         : "text-ink/60 hover:bg-white/70 hover:text-ink"
     }`;

  const mobileLinkClass = ({ isActive }) =>
    `rounded-xl px-4 py-3 text-base font-semibold transition-all duration-300 ease-out
     focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400
     ${
       isActive
         ? "bg-amber-100/80 text-amber-900"
         : "text-ink/70 hover:bg-amber-50 hover:pl-5 hover:text-ink"
     }`;

  const bar =
    "absolute left-0 block h-0.5 rounded-full bg-current transition-all duration-300 ease-out";

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ease-out ${
        scrolled
          ? "border-b border-amber-100/80 bg-white/80 shadow-[0_8px_30px_-12px_rgba(120,80,0,0.18)] backdrop-blur-xl"
          : "border-b border-transparent bg-white/60 backdrop-blur-md"
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between px-4 transition-all duration-500 ease-out ${
          scrolled ? "py-2" : "py-4"
        }`}
      >
        <Link
          to="/"
          className="flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label="FixBee home"
        >
          <img
            src="/logo.png"
            alt="FixBee"
            className={`w-auto transition-all duration-500 ease-out ${
              scrolled ? "h-11" : "h-14"
            }`}
          />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-3 lg:flex">
          <nav
            className="flex items-center gap-0.5 rounded-full bg-amber-50/80 p-1 ring-1 ring-amber-100"
            aria-label="Main navigation"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={desktopLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/become-provider"
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-amber-500 hover:text-ink hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 active:translate-y-0"
          >
            Join as a provider
          </Link>
        </div>

        {/* Mobile toggle: text + animated hamburger */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`flex items-center gap-2.5 rounded-full py-2 pl-4 pr-3.5 text-sm font-semibold transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:hidden ${
            open
              ? "bg-ink text-white"
              : "bg-amber-50 text-ink ring-1 ring-amber-100 hover:bg-amber-100"
          }`}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span className="relative block h-4 w-5" aria-hidden="true">
            <span
              className={`${bar} w-5 ${open ? "top-[7px] rotate-45" : "top-0"}`}
            />
            <span
              className={`${bar} top-[7px] ${
                open ? "w-5 scale-x-0 opacity-0" : "w-3.5 opacity-100"
              }`}
            />
            <span
              className={`${bar} w-5 ${open ? "top-[7px] -rotate-45" : "top-[14px]"}`}
            />
          </span>
        </button>
      </div>

      {/* Click-away layer: closes the menu when tapping outside */}
      {open && (
        <div
          className="fixed inset-0 -z-10 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile dropdown: overlays the page, so content never shifts */}
      <div
        id="mobile-navigation"
        className={`absolute inset-x-0 top-full z-50 px-4 pb-4 pt-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          open
            ? "visible translate-y-0 opacity-100"
            : "pointer-events-none invisible -translate-y-2 opacity-0"
        }`}
        aria-hidden={!open}
      >
        <nav
          className="mx-auto flex max-h-[calc(100vh-6rem)] max-w-6xl flex-col gap-1 overflow-y-auto rounded-2xl bg-white p-2 shadow-[0_20px_50px_-12px_rgba(120,80,0,0.3)] ring-1 ring-amber-100"
          aria-label="Mobile navigation"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={mobileLinkClass}
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/become-provider"
            onClick={() => setOpen(false)}
            tabIndex={open ? 0 : -1}
            className="mt-1 rounded-xl bg-ink px-4 py-3 text-center text-base font-semibold text-white transition-all duration-300 ease-out hover:bg-amber-500 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Join as a provider
          </Link>
        </nav>
      </div>
    </header>
  );
}