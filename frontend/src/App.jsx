import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import NotFound from "./pages/NotFound.jsx";
import AdminLogin from "./admin/AdminLogin.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import ProfileEditor from "./admin/ProfileEditor.jsx";
import AboutEditor from "./admin/AboutEditor.jsx";
import ResumeManager from "./admin/ResumeManager.jsx";
import ContactManager from "./admin/ContactManager.jsx";
import {
  SkillsManager, ProjectsManager, EducationManager, CertificatesManager, SocialLinksManager,
} from "./admin/managers.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="profile" element={<ProfileEditor />} />
        <Route path="about" element={<AboutEditor />} />
        <Route path="skills" element={<SkillsManager />} />
        <Route path="projects" element={<ProjectsManager />} />
        <Route path="education" element={<EducationManager />} />
        <Route path="certificates" element={<CertificatesManager />} />
        <Route path="resume" element={<ResumeManager />} />
        <Route path="messages" element={<ContactManager />} />
        <Route path="social" element={<SocialLinksManager />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
