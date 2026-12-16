"""Field definitions + generic create/update/delete logic shared by all admin modules."""
import re
from datetime import date

from ..extensions import db
from ..models import About, Certificate, Education, Profile, Project, Skill, SocialLink
from ..utils.uploads import UploadError, delete_upload, save_upload


class ValidationError(ValueError):
    pass


URL_RE = re.compile(r"^(https?://|mailto:)\S+$", re.I)
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def F(kind, req=False, **kw):
    return {"kind": kind, "req": req, **kw}


COLLECTIONS = {
    "skills": {
        "model": Skill,
        "order": lambda: (Skill.category, Skill.display_order, Skill.id),
        "fields": {
            "skill_name": F("str", True, max=100),
            "category": F("str", True, max=50),
            "proficiency": F("int", lo=0, hi=100),
            "display_order": F("int", lo=0, hi=100000, default=0),
        },
    },
    "projects": {
        "model": Project,
        "order": lambda: (Project.created_at.desc(), Project.id.desc()),
        "fields": {
            "title": F("str", True, max=200),
            "description": F("text", True),
            "problem_statement": F("text"),
            "technologies": F("text"),
            "features": F("text"),
            "objectives": F("text"),
            "github_url": F("url"),
            "demo_url": F("url"),
            "image": F("file", folder="projects", types=["image"]),
        },
    },
    "education": {
        "model": Education,
        "order": lambda: (Education.id.desc(),),
        "fields": {
            "degree": F("str", True, max=200),
            "institution": F("str", True, max=200),
            "university": F("str", max=200),
            "academic_year": F("str", max=50),
            "description": F("text"),
        },
    },
    "certificates": {
        "model": Certificate,
        "order": lambda: (Certificate.completion_date.desc(), Certificate.id.desc()),
        "fields": {
            "title": F("str", True, max=200),
            "organization": F("str", True, max=200),
            "completion_date": F("date"),
            "description": F("text"),
            "verification_url": F("url"),
            "certificate_file": F("file", True, folder="certificates", types=["image", "pdf"]),
        },
    },
    "social_links": {
        "model": SocialLink,
        "order": lambda: (SocialLink.id,),
        "fields": {"platform": F("str", True, max=50), "url": F("url", True)},
    },
}

SINGLETONS = {
    "profile": {
        "model": Profile,
        "fields": {
            "full_name": F("str", max=120),
            "professional_title": F("text"),
            "introduction": F("text"),
            "email": F("email"),
            "phone": F("str", max=30),
            "location": F("str", max=150),
            "profile_image": F("file", folder="profile", types=["image"]),
        },
    },
    "about": {
        "model": About,
        "fields": {
            "description": F("text"),
            "career_objective": F("text"),
            "interests": F("text"),
        },
    },
}


def _label(name):
    return name.replace("_", " ").capitalize()


def _clean(name, f, raw):
    label = _label(name)
    value = (raw or "").strip()
    kind = f["kind"]
    if not value:
        if f.get("req"):
            raise ValidationError(f"{label} is required.")
        return f.get("default")
    if kind == "str":
        if len(value) > f["max"]:
            raise ValidationError(f"{label} must be at most {f['max']} characters.")
    elif kind == "text":
        if len(value) > 20000:
            raise ValidationError(f"{label} is too long.")
    elif kind == "int":
        try:
            value = int(value)
        except ValueError:
            raise ValidationError(f"{label} must be a whole number.")
        if not f["lo"] <= value <= f["hi"]:
            raise ValidationError(f"{label} must be between {f['lo']} and {f['hi']}.")
    elif kind == "url":
        if len(value) > 500 or not URL_RE.match(value):
            raise ValidationError(f"{label} must start with http://, https:// or mailto:.")
    elif kind == "email":
        if len(value) > 255 or not EMAIL_RE.match(value):
            raise ValidationError(f"{label} is not a valid email address.")
    elif kind == "date":
        try:
            value = date.fromisoformat(value)
        except ValueError:
            raise ValidationError(f"{label} must be a valid date.")
    return value


def save_record(obj, fields, form, files, creating=False):
    values = {}
    for name, f in fields.items():
        if f["kind"] == "file":
            continue
        if name in form or creating:
            values[name] = _clean(name, f, form.get(name))

    for name, f in fields.items():
        if f["kind"] == "file" and creating and f.get("req"):
            up = files.get(name)
            if not up or not up.filename:
                raise ValidationError(f"{_label(name)} is required.")

    new_files = {}
    try:
        for name, f in fields.items():
            up = files.get(name) if f["kind"] == "file" else None
            if up and up.filename:
                new_files[name] = save_upload(up, f["folder"], f["types"])
        old_files = [getattr(obj, n) for n in new_files]
        for key, val in {**values, **new_files}.items():
            setattr(obj, key, val)
        db.session.add(obj)
        db.session.commit()
    except UploadError as exc:
        db.session.rollback()
        for rel in new_files.values():
            delete_upload(rel)
        raise ValidationError(str(exc))
    except Exception:
        db.session.rollback()
        for rel in new_files.values():
            delete_upload(rel)
        raise
    for rel in old_files:
        delete_upload(rel)
    return obj


def delete_record(obj, fields):
    paths = [getattr(obj, n) for n, f in fields.items() if f["kind"] == "file"]
    db.session.delete(obj)
    db.session.commit()
    for rel in paths:
        delete_upload(rel)


def get_singleton(model):
    row = model.query.first()
    if not row:
        row = model()
        db.session.add(row)
        db.session.commit()
    return row
