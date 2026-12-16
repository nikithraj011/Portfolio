# Personal Portfolio Website (React + Flask + MySQL)

A full-stack portfolio with a public site and a password-protected admin panel. Every piece of content
(profile, about, skills, projects, education, certificates, resume, social links) lives in MySQL and is
edited from the admin panel. No content is hardcoded in React.

## Requirements
Python 3.10+, Node.js 18+, MySQL 8, (optional) MySQL Workbench.

## 1. Database
```sql
CREATE DATABASE portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # then edit .env (SECRET_KEY and DB_* values)
```
Generate a secret key with: `python -c "import secrets; print(secrets.token_hex(32))"`

Create the tables (pick one):
```bash
# Recommended: migrations
flask --app run db init           # first time only
flask --app run db migrate -m "initial tables"
flask --app run db upgrade
# Quick alternative
flask --app run init-db
```
Create your admin account (password is hashed with bcrypt, minimum 8 characters):
```bash
flask --app run create-admin
```
Run the server:
```bash
python run.py                     # http://127.0.0.1:5000
```

## 3. Frontend
```bash
cd frontend
npm install
npm run dev                       # http://localhost:5173
```
Vite proxies `/site-data`, `/auth`, `/manage`, `/contact`, `/uploads` and `/resume` to Flask, so
the session cookie stays same-origin. Keep both servers running.

* Public site: http://localhost:5173
* Admin panel: http://localhost:5173/admin/login

### Single-server mode
`npm run build` creates `frontend/dist`. Flask then serves the built app itself at http://127.0.0.1:5000.

## First steps after login
1. **Profile**: name, photo, titles (one per line; they rotate in the hero), intro, contact details.
2. **About**, **Skills**, **Projects**, **Education**, **Certificates**, **Resume**, **Social links**.
Sections with no data are hidden from the public site automatically.

## How the pieces talk
React calls plain Flask routes (no separate API layer):

| Route | Purpose |
|---|---|
| `GET /site-data` | All public content in one response |
| `POST /contact/send` | Validated contact form, stored in `contacts` |
| `GET /resume/view`, `/resume/download` | Streams the latest PDF from disk |
| `GET /uploads/<path>` | Public images and certificate files |
| `GET /auth/me`, `POST /auth/login`, `POST /auth/logout` | Session login |
| `/manage/...` | Admin-only create, read, update, delete (401 without a session) |

## Security notes
* bcrypt password hashes, server-side session check on every `/manage` route, session reset on login.
* CSRF token (`X-CSRF-Token`) required on every POST/PUT/DELETE.
* Uploads: extension + MIME + file-signature checks, size limits (5 MB images, 10 MB PDFs), random filenames.
* Contact form: honeypot field + 5 messages/hour/IP. Login: 5 failures/15 min/IP (in-memory, per process).
* Secrets only in `.env` (git-ignored). Set `SESSION_COOKIE_SECURE=true` behind HTTPS and run with a
  production server such as gunicorn instead of `debug=True`.

## Notes on the schema
Tables follow the specification. Two small additions: `projects.objectives` (the brief asks for project
objectives) and a 0-100 check constraint on `skills.proficiency`. Proficiency is optional and never
pre-filled. "Professional titles" are stored one per line in `profile.professional_title`.
