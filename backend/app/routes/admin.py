import os
import uuid

from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from ..extensions import db
from ..models import Contact, Resume
from ..services.content import (
    dashboard_counts, list_collection, resume_info, serialize_collection, serialize_singleton,
)
from ..services.crud import (
    COLLECTIONS, SINGLETONS, ValidationError, delete_record, get_singleton, save_record,
)
from ..utils.security import admin_guard
from ..utils.uploads import UploadError, delete_upload, save_upload

bp = Blueprint("admin", __name__, url_prefix="/manage")
bp.before_request(admin_guard)


def fail(msg, code=400):
    return jsonify(ok=False, error=msg), code


@bp.get("/dashboard")
def dashboard():
    return jsonify(ok=True, counts=dashboard_counts())


# ---- profile / about (single record each) -------------------------------------------------
def _singleton(name):
    cfg = SINGLETONS[name]
    row = get_singleton(cfg["model"])
    if request.method == "PUT":
        try:
            save_record(row, cfg["fields"], request.form, request.files)
        except ValidationError as exc:
            return fail(str(exc))
    return jsonify(ok=True, item=serialize_singleton(name, row))


@bp.route("/profile", methods=["GET", "PUT"])
def profile():
    return _singleton("profile")


@bp.route("/about", methods=["GET", "PUT"])
def about():
    return _singleton("about")


# ---- resume ---------------------------------------------------------------------------------
@bp.route("/resume", methods=["GET", "POST"])
def resume():
    if request.method == "GET":
        return jsonify(ok=True, item=resume_info())
    up = request.files.get("resume")
    if not up or not up.filename:
        return fail("Choose a PDF file to upload.")
    try:
        rel = save_upload(up, "resumes", ["pdf"])
    except UploadError as exc:
        return fail(str(exc))
    row = Resume.query.order_by(Resume.id.desc()).first()
    old = row.file_path if row else None
    row = row or Resume()
    row.file_name = secure_filename(up.filename) or "resume.pdf"
    row.file_path = rel
    db.session.add(row)
    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        delete_upload(rel)
        raise
    delete_upload(old)
    return jsonify(ok=True, item=resume_info())


# ---- contact messages -----------------------------------------------------------------------
@bp.get("/contacts")
def contacts():
    rows = Contact.query.order_by(Contact.created_at.desc(), Contact.id.desc()).all()
    return jsonify(ok=True, items=[r.to_dict() for r in rows])


@bp.put("/contacts/<int:item_id>/read")
def contact_read(item_id):
    row = db.get_or_404(Contact, item_id)
    data = request.get_json(silent=True) or {}
    row.is_read = bool(data.get("is_read", True))
    db.session.commit()
    return jsonify(ok=True, item=row.to_dict())


@bp.delete("/contacts/<int:item_id>")
def contact_delete(item_id):
    row = db.get_or_404(Contact, item_id)
    db.session.delete(row)
    db.session.commit()
    return jsonify(ok=True)


# ---- generic collections: skills, projects, education, certificates, social_links ----------
def _cfg(name):
    cfg = COLLECTIONS.get(name)
    if not cfg:
        from werkzeug.exceptions import NotFound
        raise NotFound()
    return cfg


@bp.get("/<name>")
def collection_list(name):
    _cfg(name)
    return jsonify(ok=True, items=list_collection(name))


@bp.post("/<name>")
def collection_create(name):
    cfg = _cfg(name)
    try:
        obj = save_record(cfg["model"](), cfg["fields"], request.form, request.files, creating=True)
    except ValidationError as exc:
        return fail(str(exc))
    return jsonify(ok=True, item=serialize_collection(name, obj)), 201


@bp.put("/<name>/<int:item_id>")
def collection_update(name, item_id):
    cfg = _cfg(name)
    obj = db.get_or_404(cfg["model"], item_id)
    try:
        save_record(obj, cfg["fields"], request.form, request.files)
    except ValidationError as exc:
        return fail(str(exc))
    return jsonify(ok=True, item=serialize_collection(name, obj))


@bp.delete("/<name>/<int:item_id>")
def collection_delete(name, item_id):
    cfg = _cfg(name)
    obj = db.get_or_404(cfg["model"], item_id)
    delete_record(obj, cfg["fields"])
    return jsonify(ok=True)
