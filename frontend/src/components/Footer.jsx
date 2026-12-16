import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import { SocialIcon } from "./icons.jsx";

export default function Footer({ profile, socials }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong className="brand">{profile.full_name || "Portfolio"}</strong>
          <p className="muted">
            © {new Date().getFullYear()} {profile.full_name || ""}. All rights reserved.
          </p>
        </div>
        <div className="socials">
          {socials.map((s) => (
            <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform} className="social">
              <SocialIcon platform={s.platform} />
            </a>
          ))}
        </div>
        <div className="footer-end">
          <Link to="/admin/login" className="muted small">Admin</Link>
          <a href="#home" className="icon-btn" aria-label="Back to top"><ArrowUp size={18} /></a>
        </div>
      </div>
    </footer>
  );
}
