import { Download, FolderOpen, Mail, User } from "lucide-react";
import useTypewriter from "../hooks/useTypewriter.js";
import { SocialIcon } from "../components/icons.jsx";

export default function HeroSection({ profile, socials, resume }) {
  const role = useTypewriter(profile.roles || []);
  const initials = (profile.full_name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <section id="home" className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hello">Hello, I'm</p>
          <h1>{profile.full_name || "Your Name"}</h1>
          <p className="role" aria-live="off">
            <span>{role}</span><i className="caret" aria-hidden="true" />
          </p>
          <p className="lead">
            {profile.introduction || "Sign in to the admin panel and add your introduction under Profile."}
          </p>
          <div className="btn-row">
            <a href="#about" className="btn"><User size={18} /> About Me</a>
            <a href="#projects" className="btn btn-ghost"><FolderOpen size={18} /> View Projects</a>
            {resume && <a href={resume.download_url} download={resume.file_name} className="btn btn-ghost"><Download size={18} /> Download Resume</a>}
            <a href="#contact" className="btn btn-ghost"><Mail size={18} /> Contact Me</a>
          </div>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform} title={s.platform} className="social">
                  <SocialIcon platform={s.platform} />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="hero-photo">
          <div className="photo-frame">
            {profile.profile_image_url
              ? <img src={profile.profile_image_url} alt={profile.full_name || "Profile"} />
              : <span className="initials">{initials}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
