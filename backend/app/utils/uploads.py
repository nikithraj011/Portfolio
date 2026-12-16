import os
import uuid

from flask import current_app

EXT_RULES = {
    "png": ("image/png", "image"),
    "jpg": ("image/jpeg", "image"),
    "jpeg": ("image/jpeg", "image"),
    "webp": ("image/webp", "image"),
    "pdf": ("application/pdf", "pdf"),
}


class UploadError(ValueError):
    pass


def _signature_ok(head, ext):
    if ext == "png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in ("jpg", "jpeg"):
        return head[:3] == b"\xff\xd8\xff"
    if ext == "webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if ext == "pdf":
        return head.startswith(b"%PDF")
    return False


def save_upload(file, folder, kinds):
    """Validate and store an upload. Returns a path relative to the upload root, e.g. 'projects/ab12.png'."""
    name = file.filename or ""
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    rule = EXT_RULES.get(ext)
    if not rule or rule[1] not in kinds:
        allowed = ", ".join(sorted(e for e, r in EXT_RULES.items() if r[1] in kinds))
        raise UploadError(f"Unsupported file type. Allowed: {allowed}.")
    if file.mimetype != rule[0]:
        raise UploadError("The file's content type does not match its extension.")

    file.stream.seek(0, os.SEEK_END)
    size = file.stream.tell()
    file.stream.seek(0)
    limit = current_app.config["MAX_PDF_BYTES"] if rule[1] == "pdf" else current_app.config["MAX_IMAGE_BYTES"]
    if size == 0:
        raise UploadError("The file is empty.")
    if size > limit:
        raise UploadError(f"File is too large (max {limit // (1024 * 1024)} MB).")

    head = file.stream.read(16)
    file.stream.seek(0)
    if not _signature_ok(head, ext):
        raise UploadError("The file does not look like a valid " + ext.upper() + ".")

    safe_name = f"{uuid.uuid4().hex}.{ext}"
    dest_dir = os.path.join(current_app.config["UPLOAD_FOLDER"], folder)
    os.makedirs(dest_dir, exist_ok=True)
    file.save(os.path.join(dest_dir, safe_name))
    return f"{folder}/{safe_name}"


def delete_upload(rel_path):
    if not rel_path:
        return
    root = os.path.realpath(current_app.config["UPLOAD_FOLDER"])
    full = os.path.realpath(os.path.join(root, rel_path))
    if full.startswith(root + os.sep) and os.path.isfile(full):
        try:
            os.remove(full)
        except OSError:
            current_app.logger.warning("Could not delete %s", full)
