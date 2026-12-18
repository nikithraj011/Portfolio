import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../api.js";
import { withDefaults } from "../data/siteDefaults.js";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import HeroSection from "../sections/HeroSection.jsx";
import AboutSection from "../sections/AboutSection.jsx";
import SkillsSection from "../sections/SkillsSection.jsx";
import ProjectsSection from "../sections/ProjectsSection.jsx";
import EducationSection from "../sections/EducationSection.jsx";
import CertificatesSection from "../sections/CertificatesSection.jsx";
import ResumeSection from "../sections/ResumeSection.jsx";
import ContactSection from "../sections/ContactSection.jsx";

export default function Home() {
  const [data, setData] = useState(null);

  // Database content first; anything missing (or an offline backend) falls back to the resume defaults.
  useEffect(() => {
    api("/site-data")
      .then((d) => setData(withDefaults(d)))
      .catch(() => setData(withDefaults(null)));
  }, []);

  useEffect(() => {
    if (data?.profile?.full_name) document.title = `${data.profile.full_name} | Portfolio`;
  }, [data]);

  if (!data) {
    return <main className="center-screen" aria-busy="true"><Loader2 className="spin" size={32} /></main>;
  }

  const { profile, about, skills, projects, education, certificates, social_links, resume } = data;
  const hasAbout = about.description || about.career_objective || about.interests;
  const links = [
    { id: "home", label: "Home", show: true },
    { id: "about", label: "About", show: hasAbout },
    { id: "skills", label: "Skills", show: skills.length },
    { id: "projects", label: "Projects", show: projects.length },
    { id: "education", label: "Education", show: education.length },
    { id: "certificates", label: "Certificates", show: certificates.length },
    { id: "resume", label: "Resume", show: resume },
    { id: "contact", label: "Contact", show: true },
  ].filter((l) => l.show);

  return (
    <>
      <Navbar name={profile.full_name} links={links} />
      <main>
        <HeroSection profile={profile} socials={social_links} resume={resume} />
        {hasAbout && <AboutSection about={about} profile={profile} />}
        {skills.length > 0 && <SkillsSection skills={skills} />}
        {projects.length > 0 && <ProjectsSection projects={projects} />}
        {education.length > 0 && <EducationSection education={education} />}
        {certificates.length > 0 && <CertificatesSection certificates={certificates} />}
        {resume && <ResumeSection resume={resume} />}
        <ContactSection profile={profile} socials={social_links} />
      </main>
      <Footer profile={profile} socials={social_links} />
    </>
  );
}
