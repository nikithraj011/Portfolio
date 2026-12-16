import { useState } from "react";
import { BadgeCheck, FileText, Maximize2 } from "lucide-react";
import Reveal from "../components/Reveal.jsx";
import Modal from "../components/Modal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

const fmt = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");

export default function CertificatesSection({ certificates }) {
  const [active, setActive] = useState(null);
  return (
    <section id="certificates" className="section alt">
      <div className="container">
        <SectionHeading title="Certificates and achievements" />
        <div className="grid grid-3">
          {certificates.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 80} as="article" className="card cert-card">
              <button className="thumb cert-thumb" onClick={() => setActive(c)} aria-label={`Preview ${c.title}`}>
                {c.is_pdf ? <FileText size={44} /> : <img src={c.certificate_file_url} alt={c.title} loading="lazy" />}
                <span className="zoom"><Maximize2 size={16} /> Preview</span>
              </button>
              <div className="card-body">
                <h3>{c.title}</h3>
                <p className="muted">{c.organization}{c.completion_date ? ` · ${fmt(c.completion_date)}` : ""}</p>
                {c.description && <p className="clamp">{c.description}</p>}
                {c.verification_url && (
                  <a className="btn btn-sm btn-ghost" href={c.verification_url} target="_blank" rel="noopener noreferrer">
                    <BadgeCheck size={16} /> Verify
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {active && (
        <Modal title={active.title} wide onClose={() => setActive(null)}>
          {active.is_pdf
            ? <iframe className="pdf-frame" src={active.certificate_file_url} title={active.title} />
            : <img className="modal-img" src={active.certificate_file_url} alt={active.title} />}
          {active.description && <p className="prose-text">{active.description}</p>}
        </Modal>
      )}
    </section>
  );
}
