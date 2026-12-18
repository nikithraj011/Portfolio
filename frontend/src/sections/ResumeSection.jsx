import { useState } from "react";
import { Download, Eye, EyeOff, ExternalLink } from "lucide-react";
import SectionHeading from "../components/SectionHeading.jsx";

export default function ResumeSection({ resume }) {
  const [show, setShow] = useState(false);
  const updated = resume.uploaded_at
    ? new Date(resume.uploaded_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : null;
  return (
    <section id="resume" className="section">
      <div className="container narrow">
        <SectionHeading title="Resume" sub={updated ? `Latest version, updated ${updated}.` : "Latest version."} />
        <div className="btn-row center">
          <button className="btn" onClick={() => setShow(!show)}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />} {show ? "Hide Resume" : "View Resume"}
          </button>
          <a className="btn btn-ghost" href={resume.download_url} download={resume.file_name}><Download size={18} /> Download Resume</a>
          <a className="btn btn-ghost" href={resume.view_url} target="_blank" rel="noopener noreferrer"><ExternalLink size={18} /> Open in new tab</a>
        </div>
        {show && <iframe className="pdf-frame resume-frame" src={resume.view_url} title="Resume preview" />}
      </div>
    </section>
  );
}
