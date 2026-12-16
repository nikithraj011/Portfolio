from flask import Blueprint, jsonify, request, session

from ..extensions import bcrypt
from ..models import Admin
from ..utils import ratelimit
from ..utils.security import csrf_token

bp = Blueprint("auth", __name__, url_prefix="/auth")


@bp.get("/me")
def me():
    admin = Admin.query.get(session["admin_id"]) if session.get("admin_id") else None
    return jsonify(ok=True, authenticated=bool(admin), email=admin.email if admin else None, csrf=csrf_token())


@bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    key = f"login:{request.remote_addr}"
    if ratelimit.blocked(key, limit=5, window=900):
        return jsonify(ok=False, error="Too many failed attempts. Try again in 15 minutes."), 429

    admin = Admin.query.filter_by(email=email).first()
    if not admin or not bcrypt.check_password_hash(admin.password_hash, password):
        ratelimit.record(key)
        return jsonify(ok=False, error="Incorrect email or password."), 401

    session.clear()  # new session on login prevents session fixation
    session["admin_id"] = admin.id
    session.permanent = True
    return jsonify(ok=True, email=admin.email, csrf=csrf_token())


@bp.post("/logout")
def logout():
    session.clear()
    return jsonify(ok=True, csrf=csrf_token())
