import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import ServiceProviders from "./pages/ServiceProviders";
import Providers from "./pages/Providers";
import BecomeProvider from "./pages/BecomeProvider";
import Testimonials from "./pages/Testimonials";
import Contact from "./pages/Contact";
import RequestForm from "./pages/RequestForm";
import Track from "./pages/Track";
import Admin from "./pages/Admin";
import Provider from "./pages/Provider";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:serviceId" element={<ServiceProviders />} />
        <Route path="/providers" element={<Providers />} />
        <Route path="/become-provider" element={<BecomeProvider />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/request" element={<RequestForm />} />
        <Route path="/track" element={<Track />} />
        <Route path="/track/:trackingId" element={<Track />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin" element={<Admin />} />
      <Route path="/provider" element={<Provider />} />
    </Routes>
  );
}