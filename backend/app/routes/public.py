import os
import re

from flask import Blueprint, current_app, jsonify, request, send_from_directory

from ..extensions import db
from ..models import Contact, Resume
from ..services.content import public_payload
from ..utils import ratelimit

bp = Blueprint("public", __name__)
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@bp.get("/site-data")
def site_data():
    return jsonify(ok=True, **public_payload())


@bp.get("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(current_app.config["UPLOAD_FOLDER"], filename)


def _resume_response(as_attachment):
    row = Resume.query.order_by(Resume.id.desc()).first()
    if not row:
        return jsonify(ok=False, error="No resume has been uploaded yet."), 404
    root = current_app.config["UPLOAD_FOLDER"]
    if not os.path.isfile(os.path.join(root, row.file_path)):
        return jsonify(ok=False, error="The resume file is missing on the server."), 404
    return send_from_directory(
        root, row.file_path, mimetype="application/pdf",
        as_attachment=as_attachment, download_name=row.file_name,
    )


@bp.get("/resume/view")
def resume_view():
    return _resume_response(False)


@bp.get("/resume/download")
def resume_download():
    return _resume_response(True)


@bp.post("/contact/send")
def contact_send():
    data = request.get_json(silent=True) or {}
    if (data.get("website") or "").strip():  # honeypot: real visitors never fill this
        return jsonify(ok=True, message="Thanks! Your message has been sent.")

    key = f"contact:{request.remote_addr}"
    if ratelimit.blocked(key, limit=5, window=3600):
        return jsonify(ok=False, error="Too many messages. Please try again later."), 429

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "").strip()
    message = (data.get("message") or "").strip()

    errors = {}
    if not 2 <= len(name) <= 100:
        errors["name"] = "Enter your name (2-100 characters)."
    if len(email) > 255 or not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address."
    if not 3 <= len(subject) <= 150:
        errors["subject"] = "Enter a subject (3-150 characters)."
    if not 10 <= len(message) <= 5000:
        errors["message"] = "Write a message of 10-5000 characters."
    if errors:
        return jsonify(ok=False, error="Please fix the highlighted fields.", fields=errors), 400

    db.session.add(Contact(name=name, email=email, subject=subject, message=message))
    db.session.commit()
    ratelimit.record(key)
    return jsonify(ok=True, message="Thanks! Your message has been sent.")


# Serve the built React app when `npm run build` has been run (production-style setup).
@bp.get("/", defaults={"path": ""})
@bp.get("/<path:path>")
def frontend(path):
    dist = current_app.config["FRONTEND_DIST"]
    if os.path.isdir(dist):
        target = os.path.realpath(os.path.join(dist, path))
        if path and target.startswith(os.path.realpath(dist) + os.sep) and os.path.isfile(target):
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")
    return jsonify(ok=False, error="Not found. In development, open the React app at http://localhost:5173."), 404
