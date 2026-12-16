import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { Loader2, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLogin() {
  const { authenticated, loading, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loading && authenticated) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(email, password); nav("/admin", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="center-screen alt-bg">
      <form className="card pad login" onSubmit={submit}>
        <span className="icon-chip"><Lock size={22} /></span>
        <h1>Admin sign in</h1>
        <label className="field"><span>Email</span><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field"><span>Password</span><input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy && <Loader2 size={16} className="spin" />} Sign in</button>
        <Link to="/" className="muted small">Back to portfolio</Link>
      </form>
    </main>
  );
}
