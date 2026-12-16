import { useState } from "react";
import { Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { SocialIcon } from "../components/icons.jsx";

const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (v.subject.trim().length < 3) e.subject = "Enter a subject (at least 3 characters).";
  if (v.message.trim().length < 10) e.message = "Write at least 10 characters.";
  return e;
}

export default function ContactSection({ profile, socials }) {
  const notify = useToast();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const d = await api("/contact/send", { method: "POST", json: values });
      notify(d.message);
      setValues(EMPTY);
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const field = (k, label, type = "text", area = false) => (
    <label key={k} className={`field ${errors[k] ? "has-error" : ""}`}>
      <span>{label}</span>
      {area
        ? <textarea rows={5} value={values[k]} onChange={set(k)} maxLength={5000} />
        : <input type={type} value={values[k]} onChange={set(k)} maxLength={255} />}
      {errors[k] && <small className="error">{errors[k]}</small>}
    </label>
  );

  return (
    <section id="contact" className="section alt">
      <div className="container">
        <SectionHeading title="Contact" sub="Have a role, project or question in mind? Send me a message." />
        <div className="contact-grid">
          <Reveal className="stack">
            {profile.email && <a className="contact-line" href={`mailto:${profile.email}`}><Mail size={20} /> {profile.email}</a>}
            {profile.phone && <a className="contact-line" href={`tel:${profile.phone}`}><Phone size={20} /> {profile.phone}</a>}
            {profile.location && <span className="contact-line"><MapPin size={20} /> {profile.location}</span>}
            {socials.length > 0 && (
              <div className="socials">
                {socials.map((s) => (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="social" aria-label={s.platform} title={s.platform}>
                    <SocialIcon platform={s.platform} />
                  </a>
                ))}
              </div>
            )}
          </Reveal>
          <Reveal delay={100}>
            <form className="card form" onSubmit={submit} noValidate>
              <div className="two">
                {field("name", "Full name")}
                {field("email", "Email address", "email")}
              </div>
              {field("subject", "Subject")}
              {field("message", "Message", "text", true)}
              <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={set("website")} name="website" />
              <button className="btn" disabled={busy}>
                {busy ? <Loader2 size={18} className="spin" /> : <Send size={18} />} {busy ? "Sending" : "Send message"}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
