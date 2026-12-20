#!/usr/bin/env bash
set -o errexit

echo "==> Installing Python dependencies"
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

echo "==> Collecting static files"
python manage.py collectstatic --no-input

echo "==> Running database migrations"
python manage.py migrate --no-input

echo "==> Seeding initial workshop content"
python manage.py seed_workshop

echo "==> Ensuring admin account exists (if DJANGO_SUPERUSER_* env vars are set)"
python manage.py ensure_admin

echo "==> Build finished successfully"
