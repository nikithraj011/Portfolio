"""Turns database rows into the JSON the React app displays."""
import re

from ..models import Contact, Resume
from .crud import COLLECTIONS, SINGLETONS


def split_list(text):
    if not text:
        return []
    return [p.strip() for p in re.split(r"[\n,]+", text) if p.strip()]


def file_url(rel):
    return f"/uploads/{rel}" if rel else None


def serialize(obj, fields):
    data = obj.to_dict()
    for name, f in fields.items():
        if f["kind"] == "file":
            data[name + "_url"] = file_url(data.get(name))
    return data


def serialize_collection(name, obj):
    data = serialize(obj, COLLECTIONS[name]["fields"])
    if name == "projects":
        for key in ("technologies", "features", "objectives"):
            data[key + "_list"] = split_list(data.get(key))
    if name == "certificates":
        data["is_pdf"] = (data.get("certificate_file") or "").lower().endswith(".pdf")
    return data


def serialize_singleton(name, obj):
    if obj is None:
        data = {k: None for k in SINGLETONS[name]["fields"]}
        data["profile_image_url"] = None
        if name == "profile":
            data["roles"] = []
        return data
    data = serialize(obj, SINGLETONS[name]["fields"])
    if name == "profile":
        data["roles"] = split_list(data.get("professional_title"))
    return data


def list_collection(name):
    cfg = COLLECTIONS[name]
    rows = cfg["model"].query.order_by(*cfg["order"]()).all()
    return [serialize_collection(name, r) for r in rows]


def resume_info():
    row = Resume.query.order_by(Resume.id.desc()).first()
    if not row:
        return None
    return {
        "id": row.id,
        "file_name": row.file_name,
        "uploaded_at": row.uploaded_at.isoformat(),
        "view_url": "/resume/view",
        "download_url": "/resume/download",
    }


def public_payload():
    return {
        "profile": serialize_singleton("profile", SINGLETONS["profile"]["model"].query.first()),
        "about": serialize_singleton("about", SINGLETONS["about"]["model"].query.first()),
        "skills": list_collection("skills"),
        "projects": list_collection("projects"),
        "education": list_collection("education"),
        "certificates": list_collection("certificates"),
        "social_links": list_collection("social_links"),
        "resume": resume_info(),
    }


def dashboard_counts():
    return {
        "projects": COLLECTIONS["projects"]["model"].query.count(),
        "skills": COLLECTIONS["skills"]["model"].query.count(),
        "certificates": COLLECTIONS["certificates"]["model"].query.count(),
        "education": COLLECTIONS["education"]["model"].query.count(),
        "messages": Contact.query.count(),
        "unread": Contact.query.filter_by(is_read=False).count(),
    }
