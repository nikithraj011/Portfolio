import { useState } from "react";
import { ExternalLink, FolderGit2, Github } from "lucide-react";
import Reveal from "../components/Reveal.jsx";
import Modal from "../components/Modal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

function Links({ p }) {
  return (
    <>
      {p.github_url && <a className="btn btn-sm btn-ghost" href={p.github_url} target="_blank" rel="noopener noreferrer"><Github size={16} /> GitHub</a>}
      {p.demo_url && <a className="btn btn-sm btn-ghost" href={p.demo_url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Live Demo</a>}
    </>
  );
}

function List({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="detail-block">
      <h4>{title}</h4>
      <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
}

export default function ProjectsSection({ projects }) {
  const [active, setActive] = useState(null);
  return (
    <section id="projects" className="section alt">
      <div className="container">
        <SectionHeading title="Projects" sub="Academic and personal work, with the problem each one solves." />
        <div className="grid grid-3">
          {projects.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 80} as="article" className="card project-card">
              <div className="thumb">
                {p.image_url ? <img src={p.image_url} alt={`${p.title} screenshot`} loading="lazy" /> : <FolderGit2 size={42} />}
              </div>
              <div className="card-body">
                <h3>{p.title}</h3>
                <p className="clamp">{p.description}</p>
                <div className="tags">{p.technologies_list.slice(0, 5).map((t) => <span key={t} className="tag">{t}</span>)}</div>
                <div className="btn-row">
                  <button className="btn btn-sm" onClick={() => setActive(p)}>View Details</button>
                  <Links p={p} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {active && (
        <Modal title={active.title} wide onClose={() => setActive(null)}>
          {active.image_url && <img className="modal-img" src={active.image_url} alt={`${active.title} screenshot`} />}
          <p className="prose-text">{active.description}</p>
          {active.problem_statement && <div className="detail-block"><h4>Problem statement</h4><p className="prose-text">{active.problem_statement}</p></div>}
          <List title="Objectives" items={active.objectives_list} />
          <List title="Main features" items={active.features_list} />
          {active.technologies_list.length > 0 && (
            <div className="detail-block"><h4>Technologies used</h4>
              <div className="tags">{active.technologies_list.map((t) => <span key={t} className="tag">{t}</span>)}</div>
            </div>
          )}
          <div className="btn-row"><Links p={active} /></div>
        </Modal>
      )}
    </section>
  );
}
