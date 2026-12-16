import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

const chips = (t) => (t || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

export default function AboutSection({ about, profile }) {
  const interests = chips(about.interests);
  return (
    <section id="about" className="section alt">
      <div className="container">
        <SectionHeading title="About me" />
        <div className="about-grid">
          <Reveal className="prose">
            <p>{about.description}</p>
          </Reveal>
          <Reveal delay={100} className="stack">
            {about.career_objective && (
              <div className="card">
                <h3>Career objective</h3>
                <p className="prose-text">{about.career_objective}</p>
              </div>
            )}
            {interests.length > 0 && (
              <div className="card">
                <h3>Interests and goals</h3>
                <div className="tags">{interests.map((i) => <span key={i} className="tag">{i}</span>)}</div>
              </div>
            )}
            {profile.location && <p className="muted">Based in {profile.location}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
