import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout() {
  const { pathname } = useLocation();
  const fullBleed = pathname === "/" || pathname === "/about";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-paper text-ink">
      <Navbar />
      <main className="flex-1">
        {fullBleed ? (
          <Outlet />
        ) : (
          <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-12">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
