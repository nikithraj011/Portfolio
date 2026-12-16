import secrets

from flask import jsonify, request, session


def csrf_token():
    if "csrf" not in session:
        session["csrf"] = secrets.token_hex(32)
    return session["csrf"]


def csrf_protect():
    """Registered as before_request: every state-changing call needs the session's token."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        sent = request.headers.get("X-CSRF-Token", "")
        expected = session.get("csrf", "")
        if not sent or not expected or not secrets.compare_digest(sent, expected):
            return jsonify(ok=False, error="Your session expired. Refresh the page and try again."), 400


def admin_guard():
    if not session.get("admin_id"):
        return jsonify(ok=False, error="Please sign in to continue."), 401
