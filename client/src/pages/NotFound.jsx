import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <img src="/bee.png" alt="" className="mx-auto h-40 w-40 rounded-full object-cover opacity-90" />
      <h1 className="mt-4 text-4xl font-black">Page not found</h1>
      <p className="mt-2 text-ink/60">Looks like this bee flew to the wrong place.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-amber-400 px-6 py-3 font-bold hover:bg-amber-500">
        Go home
      </Link>
    </div>
  );
}