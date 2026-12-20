from django.urls import path

from carte import views

urlpatterns = [
    path("", views.accueil, name="accueil"),
]
