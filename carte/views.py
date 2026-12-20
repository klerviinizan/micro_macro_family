import json
from pathlib import Path

from django.shortcuts import render

# Tout se règle dans enigmes.json (la carte, les énigmes, les images de solution).
FICHIER = Path(__file__).resolve().parent / "enigmes.json"


def accueil(request):
    donnees = json.loads(FICHIER.read_text(encoding="utf-8"))
    return render(request, "carte/index.html", {
        "carte": donnees["carte"],
        "enigmes": donnees["enigmes"],
    })
