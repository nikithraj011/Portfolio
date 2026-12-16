import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import { SkillIcon } from "../components/icons.jsx";

export default function SkillsSection({ skills }) {
  const groups = [];
  skills.forEach((s) => {
    let g = groups.find((x) => x.name === s.category);
    if (!g) groups.push((g = { name: s.category, items: [] }));
    g.items.push(s);
  });
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHeading title="Skills" sub="Tools and strengths I work with." />
        {groups.map((g) => (
          <div key={g.name} className="skill-group">
            <h3>{g.name}</h3>
            <div className="grid grid-4">
              {g.items.map((s, i) => (
                <Reveal key={s.id} delay={i * 50} className="card skill-card">
                  <div className="skill-top">
                    <span className="icon-chip"><SkillIcon name={s.skill_name} category={s.category} /></span>
                    <strong>{s.skill_name}</strong>
                    {s.proficiency != null && <span className="pct">{s.proficiency}%</span>}
                  </div>
                  {s.proficiency != null && (
                    <div className="bar" role="progressbar" aria-valuenow={s.proficiency} aria-valuemin={0} aria-valuemax={100} aria-label={s.skill_name}>
                      <span style={{ "--w": `${s.proficiency}%` }} />
                    </div>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
