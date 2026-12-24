import hashlib
import json
from pathlib import Path

from django.shortcuts import render

# La première affiche se règle dans enigmes.json (la carte, les énigmes, les images de solution).
FICHIER = Path(__file__).resolve().parent / "enigmes.json"


def affiche(request):
    donnees = json.loads(FICHIER.read_text(encoding="utf-8"))
    return render(request, "carte/index.html", {
        "carte": donnees["carte"],
        "enigmes": donnees["enigmes"],
    })


def version_du_jeu():
    """Change dès que le jeu change : le navigateur ne garde pas d'anciennes images."""
    jeu = Path(__file__).resolve().parent / "static" / "enquetes"
    h = hashlib.md5(usedforsecurity=False)
    for nom in ("enquetes.json", "enquetes.js", "enquetes.css", "tuiles/a_0_0.webp"):
        h.update((jeu / nom).read_bytes())
    return h.hexdigest()[:8]


VERSION = version_du_jeu()


def enquetes(request):
    # Le contenu (textes et positions) est dans static/enquetes/enquetes.json.
    return render(request, "carte/enquetes.html", {"version": VERSION})
