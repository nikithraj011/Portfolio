"""Create the admin account (or reset its password):  python create_admin.py

Uses ADMIN_EMAIL / ADMIN_PASSWORD from .env if set, otherwise asks in the terminal.
Also creates any missing database tables first, so it is safe to run on a fresh database.
"""
import getpass
import os
import sys

from app import create_app
from app.extensions import bcrypt, db
from app.models import Admin


def main():
    email = (os.getenv("ADMIN_EMAIL") or input("Admin email: ")).strip().lower()
    password = os.getenv("ADMIN_PASSWORD")
    if not password:
        password = getpass.getpass("Admin password (min 8 characters): ")
        if password != getpass.getpass("Confirm password: "):
            sys.exit("Passwords do not match.")
    if "@" not in email:
        sys.exit("Enter a valid email address.")
    if len(password) < 8:
        sys.exit("Password must be at least 8 characters.")

    app = create_app()
    with app.app_context():
        db.create_all()  # no-op for tables that already exist
        admin = Admin.query.filter_by(email=email).first() or Admin(email=email)
        admin.password_hash = bcrypt.generate_password_hash(password).decode()
        db.session.add(admin)
        db.session.commit()
    print(f"Admin ready: {email}")


if __name__ == "__main__":
    main()