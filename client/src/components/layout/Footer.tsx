import { ShieldCheck } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <ShieldCheck size={16} className="site-footer__icon" />
        <div>
          <p>
            This tool analyzes response headers only. It is not a full
            vulnerability scanner, and a present header does not guarantee a
            secure configuration.
          </p>
          <p className="site-footer__credit">
            Designed and developed by <strong>Sara Moradkhani</strong> ·{" "}
            {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;