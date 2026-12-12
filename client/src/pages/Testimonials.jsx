import { Link } from "react-router-dom";
import TestimonialsSection from "../components/TestimonialsSection";

export default function Testimonials() {
  return (
    <div className="pb-10 pt-2 sm:pt-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black">What our customers say</h1>
        <p className="mt-1 text-ink/60">
          Honest feedback from people who got their repairs done with FixBee.
        </p>
      </div>
      <TestimonialsSection />
      <div className="mt-10 text-center">
        <Link
          to="/services"
          className="rounded-xl bg-amber-400 px-6 py-3 font-bold hover:bg-amber-500"
        >
          Request a repair
        </Link>
      </div>
    </div>
  );
}