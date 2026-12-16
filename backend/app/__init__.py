import os

import click
from flask import Flask, jsonify
from sqlalchemy.exc import SQLAlchemyError
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import bcrypt, db, migrate
from .utils.security import csrf_protect


def create_app(overrides=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if overrides:
        app.config.update(overrides)

    for sub in ("profile", "projects", "certificates", "resumes"):
        os.makedirs(os.path.join(app.config["UPLOAD_FOLDER"], sub), exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    from . import models  # noqa: F401  (registers tables for migrations)

    from .routes import admin, auth, public
    app.register_blueprint(auth.bp)
    app.register_blueprint(admin.bp)
    app.register_blueprint(public.bp)
    app.before_request(csrf_protect)

    @app.errorhandler(HTTPException)
    def http_error(exc):
        messages = {
            404: "Not found.", 405: "Method not allowed.",
            413: "The upload is too large (10 MB maximum).",
        }
        return jsonify(ok=False, error=messages.get(exc.code, exc.description)), exc.code

    @app.errorhandler(SQLAlchemyError)
    def db_error(exc):
        db.session.rollback()
        app.logger.exception("Database error")
        return jsonify(ok=False, error="A database error occurred. Please try again."), 500

    @app.errorhandler(Exception)
    def unexpected(exc):
        db.session.rollback()
        app.logger.exception("Unhandled error")
        return jsonify(ok=False, error="Something went wrong on the server."), 500

    register_cli(app)
    return app


def register_cli(app):
    @app.cli.command("init-db")
    def init_db():
        """Create all tables directly (quick alternative to `flask db upgrade`)."""
        db.create_all()
        click.echo("Tables created.")

    @app.cli.command("create-admin")
    @click.option("--email", default=lambda: os.getenv("ADMIN_EMAIL") or None, prompt="Admin email")
    @click.option("--password", default=lambda: os.getenv("ADMIN_PASSWORD") or None,
                  prompt=True, hide_input=True, confirmation_prompt=True)
    def create_admin(email, password):
        """Create the admin account, or reset its password if the email exists."""
        from .models import Admin
        email = email.strip().lower()
        if len(password) < 8:
            raise click.ClickException("Password must be at least 8 characters.")
        admin = Admin.query.filter_by(email=email).first() or Admin(email=email)
        admin.password_hash = bcrypt.generate_password_hash(password).decode()
        db.session.add(admin)
        db.session.commit()
        click.echo(f"Admin ready: {email}")
