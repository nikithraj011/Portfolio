import { NavLink, useNavigate } from "react-router-dom";
import {
  Award, Briefcase, ExternalLink, FileText, FolderKanban, GraduationCap, Inbox, LayoutDashboard,
  Link2, LogOut, User, UserCircle, Wrench,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const items = [
  ["/admin", "Dashboard", LayoutDashboard, true], ["/admin/profile", "Profile", User], ["/admin/about", "About", UserCircle],
  ["/admin/skills", "Skills", Wrench], ["/admin/projects", "Projects", FolderKanban], ["/admin/education", "Education", GraduationCap],
  ["/admin/certificates", "Certificates", Award], ["/admin/resume", "Resume", FileText],
  ["/admin/messages", "Messages", Inbox], ["/admin/social", "Social links", Link2],
];

export default function AdminSidebar({ open, close }) {
  const { logout, email } = useAuth();
  const nav = useNavigate();
  const notify = useToast();
  const out = async () => {
    try { await logout(); nav("/admin/login", { replace: true }); } catch (e) { notify(e.message, "error"); }
  };
  return (
    <>
      {open && <div className="scrim" onClick={close} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="side-brand"><Briefcase size={20} /> Portfolio admin</div>
        <nav>
          {items.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end} onClick={close}><Icon size={18} /> {label}</NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> View site</a>
          <p className="small muted ellipsis" title={email}>{email}</p>
          <button className="btn btn-ghost btn-sm" onClick={out}><LogOut size={16} /> Log out</button>
        </div>
      </aside>
    </>
  );
}
