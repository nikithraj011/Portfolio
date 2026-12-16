import CrudManager from "./CrudManager.jsx";

const clip = (n) => (it) => {
  const t = it[n] || "";
  return t.length > 60 ? t.slice(0, 60) + "…" : t || "—";
};
const link = (key) => (it) => it[key] ? <a href={it[key]} target="_blank" rel="noopener noreferrer">Open</a> : "—";
const IMG = ".png,.jpg,.jpeg,.webp";

export const SkillsManager = () => (
  <CrudManager title="Skills" noun="Skill" endpoint="skills"
    intro="Proficiency is optional. Leave it empty to show the skill without a progress bar."
    columns={[
      { key: "skill_name", label: "Skill" }, { key: "category", label: "Category" },
      { key: "proficiency", label: "Proficiency", render: (s) => (s.proficiency == null ? "—" : `${s.proficiency}%`) },
      { key: "display_order", label: "Order" },
    ]}
    fields={[
      { name: "skill_name", label: "Skill name", required: true },
      { name: "category", label: "Category", required: true, suggestions: ["Technical", "Soft"], placeholder: "Technical or Soft" },
      { name: "proficiency", label: "Proficiency (0-100)", type: "number", min: 0, max: 100 },
      { name: "display_order", label: "Display order", type: "number", min: 0, help: "Lower numbers appear first within a category." },
    ]} />
);

export const ProjectsManager = () => (
  <CrudManager title="Projects" noun="Project" endpoint="projects"
    columns={[
      { key: "image", label: "Image", render: (p) => (p.image_url ? <img className="mini" src={p.image_url} alt="" /> : "—") },
      { key: "title", label: "Title" }, { key: "description", label: "Description", render: clip("description") },
      { key: "github_url", label: "GitHub", render: link("github_url") }, { key: "demo_url", label: "Demo", render: link("demo_url") },
    ]}
    fields={[
      { name: "title", label: "Project title", required: true, full: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "problem_statement", label: "Problem statement", type: "textarea" },
      { name: "objectives", label: "Objectives", type: "textarea", help: "One per line." },
      { name: "features", label: "Main features", type: "textarea", help: "One per line." },
      { name: "technologies", label: "Technologies used", type: "textarea", rows: 2, help: "Separate with commas, e.g. Python, Flask, MySQL." },
      { name: "github_url", label: "GitHub repository link", type: "url", placeholder: "https://github.com/..." },
      { name: "demo_url", label: "Live demo link", type: "url", placeholder: "https://..." },
      { name: "image", label: "Project screenshot", type: "file", accept: IMG, help: "PNG, JPG or WebP, up to 5 MB." },
    ]} />
);

export const EducationManager = () => (
  <CrudManager title="Education" noun="Education record" endpoint="education"
    columns={[
      { key: "degree", label: "Degree" }, { key: "institution", label: "Institution" },
      { key: "university", label: "University" }, { key: "academic_year", label: "Years" },
    ]}
    fields={[
      { name: "degree", label: "Degree", required: true },
      { name: "institution", label: "College / institution", required: true },
      { name: "university", label: "University" },
      { name: "academic_year", label: "Academic year", placeholder: "e.g. 2022 - 2025" },
      { name: "description", label: "Course details, achievements and coursework", type: "textarea", rows: 6 },
    ]} />
);

export const CertificatesManager = () => (
  <CrudManager title="Certificates" noun="Certificate" endpoint="certificates"
    columns={[
      { key: "title", label: "Title" }, { key: "organization", label: "Issuer" },
      { key: "completion_date", label: "Date" },
      { key: "certificate_file", label: "File", render: (c) => <a href={c.certificate_file_url} target="_blank" rel="noopener noreferrer">{c.is_pdf ? "PDF" : "Image"}</a> },
    ]}
    fields={[
      { name: "title", label: "Certificate title", required: true },
      { name: "organization", label: "Issuing organization", required: true },
      { name: "completion_date", label: "Completion date", type: "date" },
      { name: "verification_url", label: "Verification link", type: "url" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "certificate_file", label: "Certificate file", type: "file", required: true, accept: `${IMG},.pdf`, help: "Image (up to 5 MB) or PDF (up to 10 MB)." },
    ]} />
);

export const SocialLinksManager = () => (
  <CrudManager title="Social links" noun="Link" endpoint="social_links"
    intro="Use mailto:you@example.com for an email link."
    columns={[{ key: "platform", label: "Platform" }, { key: "url", label: "URL" }]}
    fields={[
      { name: "platform", label: "Platform", required: true, suggestions: ["LinkedIn", "GitHub", "Email", "Twitter", "Instagram", "YouTube"] },
      { name: "url", label: "Profile URL", type: "text", required: true, placeholder: "https://..." },
    ]} />
);
