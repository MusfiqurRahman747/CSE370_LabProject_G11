import { Link } from "react-router-dom";
import { button } from "../lib/ui";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-amber-400 px-6 py-20 text-center">
      <div className="comb-mask [--comb:rgb(28_25_19/0.08)]" />
      <div className="relative">
        <img src="/bee.png" alt="" className="mx-auto h-32 w-auto" />
        <h1 className="mt-6 text-5xl font-extrabold">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-ink/70">
          This page doesn’t exist or has moved. Start again from the home page or browse repair services.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className={button("primary", "lg")}>Go to the home page</Link>
          <Link to="/services" className={button("secondary", "lg")}>Browse services</Link>
        </div>
      </div>
    </div>
  );
}
