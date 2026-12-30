import { ShieldCheck } from "lucide-react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        {/* سمت چپ: آیکون و توضیح ابزار */}
        <div className="site-footer__note">
          <ShieldCheck size={16} className="site-footer__icon" />
          <p>
            This tool analyzes response headers only. It is not a full
            vulnerability scanner, and a present header does not guarantee a
            secure configuration.
          </p>
        </div>

        {/* سمت راست: نام سازنده و سال */}
        <p className="site-footer__credit">
          Designed and developed by <strong>Sara Moradkhani</strong> ·{" "}
          {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}

export default Footer;