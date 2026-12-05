import { ShieldCheck } from "lucide-react";
import UrlForm from "../features/analyzer/components/UrlForm";
import EmptyState from "../features/analyzer/components/EmptyState";

function HomePage() {
  return (
    <>
      <section className="hero">
        <span className="hero__icon">
          <ShieldCheck size={24} />
        </span>
        <h1>HTTP Security Headers Analyzer</h1>
        <p>Check how a website’s HTTP response headers protect its visitors.</p>
        <UrlForm />
      </section>

      <EmptyState />
    </>
  );
}

export default HomePage;