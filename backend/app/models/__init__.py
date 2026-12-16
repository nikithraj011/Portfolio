from datetime import date, datetime, timezone

from ..extensions import db


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Base(db.Model):
    __abstract__ = True

    def to_dict(self):
        out = {}
        for col in self.__table__.columns:
            value = getattr(self, col.name)
            if isinstance(value, (datetime, date)):
                value = value.isoformat()
            out[col.name] = value
        return out


class Admin(Base):
    __tablename__ = "admin"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), nullable=False, unique=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    def to_dict(self):
        return {"id": self.id, "email": self.email}


class Profile(Base):
    __tablename__ = "profile"
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120))
    profile_image = db.Column(db.String(255))
    professional_title = db.Column(db.Text)  # one title per line or comma separated
    introduction = db.Column(db.Text)
    email = db.Column(db.String(255))
    phone = db.Column(db.String(30))
    location = db.Column(db.String(150))


class About(Base):
    __tablename__ = "about"
    id = db.Column(db.Integer, primary_key=True)
    description = db.Column(db.Text)
    career_objective = db.Column(db.Text)
    interests = db.Column(db.Text)


class Skill(Base):
    __tablename__ = "skills"
    id = db.Column(db.Integer, primary_key=True)
    skill_name = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False, default="Technical")
    proficiency = db.Column(db.Integer)  # 0-100, optional, set by the admin
    display_order = db.Column(db.Integer, nullable=False, default=0)
    __table_args__ = (
        db.CheckConstraint("proficiency IS NULL OR (proficiency BETWEEN 0 AND 100)", name="ck_skill_prof"),
    )


class Project(Base):
    __tablename__ = "projects"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    problem_statement = db.Column(db.Text)
    technologies = db.Column(db.Text)
    features = db.Column(db.Text)
    objectives = db.Column(db.Text)
    image = db.Column(db.String(255))
    github_url = db.Column(db.String(500))
    demo_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class Education(Base):
    __tablename__ = "education"
    id = db.Column(db.Integer, primary_key=True)
    degree = db.Column(db.String(200), nullable=False)
    institution = db.Column(db.String(200), nullable=False)
    university = db.Column(db.String(200))
    academic_year = db.Column(db.String(50))
    description = db.Column(db.Text)


class Certificate(Base):
    __tablename__ = "certificates"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    organization = db.Column(db.String(200), nullable=False)
    completion_date = db.Column(db.Date)
    certificate_file = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    verification_url = db.Column(db.String(500))


class Resume(Base):
    __tablename__ = "resume"
    id = db.Column(db.Integer, primary_key=True)
    file_name = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    uploaded_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class Contact(Base):
    __tablename__ = "contacts"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    subject = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)


class SocialLink(Base):
    __tablename__ = "social_links"
    id = db.Column(db.Integer, primary_key=True)
    platform = db.Column(db.String(50), nullable=False)
    url = db.Column(db.String(500), nullable=False)
