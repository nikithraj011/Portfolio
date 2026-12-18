/**
 * Built-in content taken from Nikith Raj's resume (public/Nikith_Raj_Resume.pdf).
 *
 * How it is used: the portfolio still reads everything from the Flask/MySQL API first.
 * Anything the database leaves empty (a missing field, an empty section, no resume uploaded,
 * or the backend being offline) is filled from this file, so the site always shows the
 * resume details, photo and resume PDF straight after `npm run dev`.
 * Content you save in the admin panel always wins over these defaults.
 */

const PHOTO = "/profile.jpg";
const RESUME_FILE = "/Nikith_Raj_Resume.pdf";

const split = (t) => (t || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

const profile = {
  full_name: "Nikith Raj",
  profile_image_url: PHOTO,
  professional_title: "BCA Student\nPython Developer\nWeb Developer",
  introduction:
    "Aspiring BCA graduate with a strong interest in programming, web development, and emerging technologies. " +
    "I build projects with Python, Flask, MySQL and modern web tools, and I'm looking for an entry-level opportunity.",
  email: "nikithraj011@gmail.com",
  phone: "+91 79759 67198",
  location: "Ballari, Karnataka",
};
profile.roles = split(profile.professional_title);

const about = {
  description:
    "Aspiring BCA graduate currently pursuing a Bachelor of Computer Applications (BCA), with a strong interest in " +
    "programming, web development, and emerging technologies.",
  career_objective:
    "Seeking an entry-level opportunity to apply technical knowledge in programming, database management, and web " +
    "technologies, while gaining practical experience, enhancing professional skills, and contributing effectively " +
    "to organizational growth.",
  interests: "Programming, Web Development, Emerging Technologies",
};

let skillId = 0;
const skillGroup = (category, names) =>
  names.map((skill_name, i) => ({
    id: `default-skill-${++skillId}`, skill_name, category, proficiency: null, display_order: i,
  }));

const skills = [
  ...skillGroup("Programming Languages", ["Python", "C Programming (Basics)"]),
  ...skillGroup("Web Technologies", ["HTML", "CSS", "JavaScript"]),
  ...skillGroup("Database", ["MySQL"]),
  ...skillGroup("Frameworks", ["Flask"]),
  ...skillGroup("Version Control", ["Git", "GitHub"]),
  ...skillGroup("Soft Skills", ["Communication", "Adaptability", "Teamwork", "Time Management", "Leadership"]),
  ...skillGroup("Languages", ["English", "Kannada", "Telugu", "Hindi"]),
];

const project = (id, title, description, technologies, features) => ({
  id: `default-project-${id}`,
  title,
  description,
  problem_statement: null,
  image_url: null,
  github_url: null,
  demo_url: null,
  technologies_list: technologies,
  features_list: features,
  objectives_list: [],
});

const projects = [
  project(
    1,
    "Travel & Booking Website",
    "A responsive travel website for exploring destinations and booking travel packages, with a Flask backend and MySQL database.",
    ["HTML", "CSS", "JavaScript", "Python", "Flask", "MySQL"],
    [
      "Responsive travel website for exploring destinations and booking travel packages",
      "Frontend built with HTML, CSS and JavaScript; backend built with Python Flask",
      "MySQL integration for user authentication and booking management",
    ],
  ),
  project(
    2,
    "Real Time Emotion Detection",
    "A real-time emotion detection system built with Python and OpenCV that classifies facial expressions from a webcam feed.",
    ["Python", "OpenCV"],
    [
      "Webcam-based face detection and emotion classification",
      "Detects emotions such as happy, sad, angry, neutral and surprised",
      "Live visual feedback on the video stream",
    ],
  ),
  project(
    3,
    "AI Chatbot Using LangChain",
    "An AI-powered chatbot built with Python and LangChain that uses an LLM API to generate intelligent, context-aware responses.",
    ["Python", "LangChain", "LLM API", "FAISS", "Chroma"],
    [
      "LLM API integration for intelligent, context-aware responses",
      "Conversational memory",
      "Document-based question answering using FAISS/Chroma for efficient information retrieval",
    ],
  ),
];

// Newest first, matching the order the API returns.
const education = [
  {
    id: "default-edu-1",
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "Ballari Business College",
    university: null,
    academic_year: "2024 - 2027",
    description: "Currently pursuing.",
  },
  {
    id: "default-edu-2",
    degree: "PUC",
    institution: "Satyam PU College",
    university: null,
    academic_year: "2022 - 2024",
    description: null,
  },
  {
    id: "default-edu-3",
    degree: "SSLC",
    institution: "Vianney Vidyalaya High School",
    university: null,
    academic_year: "2021 - 2022",
    description: null,
  },
];

const social_links = [
  { id: "default-social-1", platform: "GitHub", url: "https://github.com/nikithraj011" },
  { id: "default-social-2", platform: "LinkedIn", url: "https://linkedin.com/in/nikith-raj-b16a6b352" },
  { id: "default-social-3", platform: "Mail", url: "mailto:nikithraj011@gmail.com" },
];

const resume = {
  id: "default-resume",
  file_name: "Nikith_Raj_Resume.pdf",
  uploaded_at: null,
  view_url: RESUME_FILE,
  download_url: RESUME_FILE,
};

const blank = (v) => v === null || v === undefined || (typeof v === "string" && !v.trim());

/** Fill only the empty fields of a singleton (profile / about). */
const fillFields = (server, fallback) => {
  const out = { ...(server || {}) };
  Object.keys(fallback).forEach((k) => { if (blank(out[k])) out[k] = fallback[k]; });
  return out;
};

/** Merge an API response (or null when the backend is unreachable) with the built-in defaults. */
export function withDefaults(data) {
  const d = data || {};
  const mergedProfile = fillFields(d.profile, profile);
  mergedProfile.roles = d.profile?.roles?.length ? d.profile.roles : split(mergedProfile.professional_title);
  const list = (server, fallback) => (server && server.length ? server : fallback);
  return {
    ...d,
    profile: mergedProfile,
    about: fillFields(d.about, about),
    skills: list(d.skills, skills),
    projects: list(d.projects, projects),
    education: list(d.education, education),
    certificates: d.certificates || [],
    social_links: list(d.social_links, social_links),
    resume: d.resume || resume,
  };
}
