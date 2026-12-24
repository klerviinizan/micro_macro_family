from django.urls import path
from django.views.generic import RedirectView

from carte import views

urlpatterns = [
    path("", views.enquetes, name="enquetes"),                     # le jeu des 24 enquêtes
    path("enquetes/", RedirectView.as_view(pattern_name="enquetes")),  # ancienne adresse du jeu
    path("affiche/", views.affiche, name="affiche"),                # la première affiche et ses 4 énigmes
]
