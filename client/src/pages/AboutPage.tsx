import { Link } from "react-router-dom";
import { ArrowLeft, Check, TriangleAlert, X, Minus } from "lucide-react";
import "./AboutPage.css";
const CHECKS = [
  {
    title: "Content-Security-Policy",
    text: "CSP limits which sources can load scripts and other resources.",
  },
  {
    title: "Strict-Transport-Security",
    text: "HSTS tells browsers to use HTTPS on future visits.",
  },
  {
    title: "X-Content-Type-Options",
    text: "This header prevents browsers from guessing a resource’s MIME type.",
  },
  {
    title: "Clickjacking Protection",
    text: "Framing restrictions help prevent deceptive overlays.",
  },
  {
    title: "Referrer-Policy",
    text: "This policy controls how much referrer information is sent.",
  },
  {
    title: "Permissions-Policy",
    text: "Permissions Policy limits access to browser features.",
  },
];

function AboutPage() {
  return (
    <section className="about">
      <Link to="/" className="about__back">
      <ArrowLeft size={16} /> Back to analyzer
      </Link>
      <h1>About this tool</h1>
      <p className="about__intro">
        The analyzer sends a request to a website, reads only the HTTP
        response headers and checks six browser-side protections.
      </p>

      <div className="about__grid">
        <div className="about__card">
          {CHECKS.map((item, index) => (
            <div className="about__check" key={item.title}>
              <span className="about__number">0{index + 1}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <aside className="about__card about__status">
          <h2>Status meanings</h2>

          <span className="badge badge--present">
            <Check size={14} /> Present
          </span>
          <p>The header is set and provides the expected protection.</p>

          <span className="badge badge--weak">
            <TriangleAlert size={14} /> Weak
          </span>
          <p>The configuration could be stricter.</p>

          <span className="badge badge--missing">
            <X size={14} /> Missing
          </span>
          <p>The expected header was not returned.</p>

          <span className="badge badge--na">
            <Minus size={14} /> Not applicable
          </span>
          <p>The check does not apply to this response.</p>

          <div className="about__note">
            <h3>Headers only</h3>
            <p>
              The tool reads response headers and nothing else. A present
              header does not guarantee a secure site, and a missing one is
              not always a vulnerability.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default AboutPage;