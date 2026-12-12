import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-2">
            <img src="/logo.png" alt="FixBee" className="h-12 w-auto rounded-lg bg-white" />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/65">
            Friendly repairs from local providers you can trust. Browse, book,
            and track your request in one place.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-amber-400">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li><Link to="/services" className="hover:text-amber-300">Services</Link></li>
            <li><Link to="/providers" className="hover:text-amber-300">Providers</Link></li>
            <li><Link to="/about" className="hover:text-amber-300">About FixBee</Link></li>
            <li><Link to="/testimonials" className="hover:text-amber-300">Customer reviews</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-amber-400">Get started</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li><Link to="/request" className="hover:text-amber-300">Request a repair</Link></li>
            <li><Link to="/track" className="hover:text-amber-300">Track a request</Link></li>
            <li><Link to="/become-provider" className="hover:text-amber-300">Become a provider</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-amber-400">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li><a href="mailto:support@fixbee.example" className="hover:text-amber-300">support@fixbee.example</a></li>
            <li>Sat–Thu, 9:00 AM–6:00 PM</li>
            <li><Link to="/contact" className="hover:text-amber-300">Send us a message</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} FixBee. All rights reserved.
      </div>
    </footer>
  );
}
