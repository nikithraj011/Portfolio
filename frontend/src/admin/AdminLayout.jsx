import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Loader2, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import AdminSidebar from "./AdminSidebar.jsx";

export default function AdminLayout() {
  const { loading, authenticated } = useAuth();
  const [open, setOpen] = useState(false);
  if (loading) return <main className="center-screen"><Loader2 className="spin" size={32} /></main>;
  if (!authenticated) return <Navigate to="/admin/login" replace />;
  return (
    <div className="admin">
      <AdminSidebar open={open} close={() => setOpen(false)} />
      <div className="admin-main">
        <div className="admin-topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <strong>Admin</strong>
        </div>
        <div className="admin-content"><Outlet /></div>
      </div>
    </div>
  );
}
