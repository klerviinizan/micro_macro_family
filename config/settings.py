"""Réglages du site « BREST à la loupe »."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# En ligne, mettez une vraie valeur secrète dans la variable DJANGO_SECRET_KEY.
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-seulement-a-changer-en-ligne")

# DEBUG est désactivé par défaut. Pour l'activer en local : DJANGO_DEBUG=1
DEBUG = os.environ.get("DJANGO_DEBUG", "0") == "1"

ALLOWED_HOSTS = [
    "localhost",
    "127.0.0.1",
    ".pythonanywhere.com",
    ".onrender.com",
]

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "carte",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.gzip.GZipMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {"context_processors": ["django.template.context_processors.request"]},
    },
]

# Pas de base de données : le site n'affiche qu'une carte.
DATABASES = {}

LANGUAGE_CODE = "fr-fr"
TIME_ZONE = "Europe/Paris"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
# Les images et scripts sont servis directement depuis carte/static/ : ce qu'on voit
# est toujours la dernière version, même sans relancer collectstatic en local.
WHITENOISE_USE_FINDERS = True
