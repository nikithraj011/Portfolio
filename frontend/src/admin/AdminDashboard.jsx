import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, FolderKanban, GraduationCap, Inbox, Loader2, Wrench } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";

const cards = [
  ["projects", "Total projects", FolderKanban, "/admin/projects"], ["skills", "Total skills", Wrench, "/admin/skills"],
  ["certificates", "Total certificates", Award, "/admin/certificates"], ["education", "Education records", GraduationCap, "/admin/education"],
  ["messages", "Contact messages", Inbox, "/admin/messages"],
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const notify = useToast();
  useEffect(() => { api("/manage/dashboard").then((d) => setCounts(d.counts)).catch((e) => notify(e.message, "error")); }, [notify]);
  return (
    <div>
      <div className="page-head"><div><h1>Dashboard</h1><p className="muted">Everything you change here updates the public site immediately.</p></div></div>
      {!counts ? <Loader2 className="spin" /> : (
        <div className="grid grid-3">
          {cards.map(([key, label, Icon, to]) => (
            <Link key={key} to={to} className="card stat">
              <span className="icon-chip"><Icon size={22} /></span>
              <div><strong className="num">{counts[key]}</strong><p className="muted">{label}{key === "messages" && counts.unread ? ` (${counts.unread} unread)` : ""}</p></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
