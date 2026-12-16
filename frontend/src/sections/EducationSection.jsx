import { GraduationCap } from "lucide-react";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

export default function EducationSection({ education }) {
  return (
    <section id="education" className="section">
      <div className="container narrow">
        <SectionHeading title="Education" />
        <ol className="timeline">
          {education.map((e, i) => (
            <Reveal as="li" key={e.id} delay={i * 80}>
              <span className="dot"><GraduationCap size={16} /></span>
              <div className="card">
                {e.academic_year && <span className="pill">{e.academic_year}</span>}
                <h3>{e.degree}</h3>
                <p className="muted">{[e.institution, e.university].filter(Boolean).join(", ")}</p>
                {e.description && <p className="prose-text">{e.description}</p>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
