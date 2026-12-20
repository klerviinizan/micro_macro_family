from django.shortcuts import render

# Les 4 scènes cachées : (titre, indice, x, y) en coordonnées de la carte (2400 x 1400).
SCENES = [
    ("Le goéland voleur", "Il chipe une crêpe sur un quai de la marina.", 1297, 1060),
    ("Le vélo à l'eau", "Quelqu'un l'a jeté dans la Penfeld, en amont.", 894, 188),
    ("Le cambrioleur de toit", "Tout en noir, sur un toit plat, à droite.", 2236, 479),
    ("Le voyageur en retard", "Le ferry est parti sans lui…", 2128, 1272),
]


def accueil(request):
    scenes = [{"titre": t, "indice": i, "x": x, "y": y} for t, i, x, y in SCENES]
    return render(request, "carte/index.html", {"scenes": scenes})
