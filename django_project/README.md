# ALITETECH Python Beginners Workshop 2027 (Django Edition)

Production-ready Django web application for **ALITETECH Python Beginners Workshop 2027** (May 8–9, 2027 · Engineering Library, Federal University of Technology, Minna, Niger State, Nigeria).

## Local Development Setup

```bash
cd django_project
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py makemigrations events
python manage.py migrate
python manage.py seed_workshop
python manage.py createsuperuser
python manage.py runserver
```

- Website: `http://127.0.0.1:8000/`
- Code of Conduct: `http://127.0.0.1:8000/code-of-conduct/`
- External Registration Redirect: `http://127.0.0.1:8000/register/`
- Django Admin: `http://127.0.0.1:8000/admin/`

## Configuring the Google Forms Registration URL

No registration URL is hardcoded. Set it in **either**:

1. **Django Admin** → `Event Settings` → `Registration URL` (recommended for updates without redeployment), **or**
2. Environment variable `REGISTRATION_URL=https://docs.google.com/forms/...`

Every registration button routes through `/register/` so you only ever update the URL in one place.

## Running Tests

```bash
python manage.py test events
```

## Render Deployment (Free Subdomain, Custom Domain Ready)

1. Push this repository to GitHub/GitLab.
2. Either:
   - **Blueprint (recommended):** In Render, choose **New → Blueprint**. It automatically reads `render.yaml` at the repo root (which sets `rootDir: django_project`).
   - **Manual Web Service:** Set:
     - **Root Directory:** `django_project` *(important — leaving this blank causes `No such file or directory: 'requirements.txt'`)*
     - **Build Command:** `bash build.sh`
     - **Start Command:** `gunicorn config.wsgi:application --log-file -`
     - Attach a free Render PostgreSQL database.
3. Ensure these environment variables are set:
   - `DJANGO_SETTINGS_MODULE=config.settings.prod`
   - `SECRET_KEY` (auto-generated strong random string)
   - `DATABASE_URL` (linked from Render PostgreSQL)
   - `REGISTRATION_URL` (optional; can also be managed in Django Admin)
   - `WHATSAPP_GROUP_URL` (optional; can also be managed in Django Admin)
4. Run `python manage.py createsuperuser` via Render Shell to access `/admin/`.
5. Render assigns a free `*.onrender.com` subdomain automatically (`RENDER_EXTERNAL_HOSTNAME` is picked up for `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS`). When you are ready for a custom domain later, add it in Render and include it in `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS`.
