import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="center-screen">
      <h1>Page not found</h1>
      <p className="muted">The page you opened doesn't exist.</p>
      <Link className="btn" to="/">Go to the portfolio</Link>
    </main>
  );
}
