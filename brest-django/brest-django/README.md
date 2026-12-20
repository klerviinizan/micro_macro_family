# BREST à la loupe : le site Django

Une petite application Django qui affiche la carte « BREST à la loupe ».
On peut se déplacer en glissant, zoomer (molette, deux doigts, boutons + et −)
et ouvrir la liste « Que chercher ? » pour les indices et les solutions.

```
brest-django/
├── manage.py              ← l'outil de Django
├── requirements.txt       ← les paquets à installer
├── config/                ← réglages du site (settings.py, urls.py, wsgi.py)
└── carte/                 ← l'application
    ├── views.py           ← la page d'accueil + la liste des scènes cachées
    ├── templates/carte/index.html
    └── static/carte/      ← la carte (brest.svg), le style et le JavaScript
```

---

## 0. L'essayer sur votre ordinateur (facultatif)

Il faut Python 3.10 ou plus. Dans un terminal, dans le dossier `brest-django` :

```bash
python -m venv .venv
# Windows :  .venv\Scripts\activate      Mac / Linux :  source .venv/bin/activate
pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py runserver
```

Ouvrez http://127.0.0.1:8000 dans le navigateur. `Ctrl + C` pour arrêter.

---

## 1. Mettre le code sur GitHub

GitHub sert juste à ranger le code. (GitHub Pages ne sait pas faire tourner
Django, c'est pour ça qu'on utilise ensuite PythonAnywhere.)

1. Créez un compte sur https://github.com si vous n'en avez pas.
2. En haut à droite, **+** puis **New repository**.
   Nom : `brest-a-la-loupe`. Laissez **Public**. Ne cochez rien d'autre. **Create repository**.
3. Sur la page qui s'affiche, cliquez le lien **uploading an existing file**.
4. Dézippez `brest-django.zip`, ouvrez le dossier `brest-django`, sélectionnez
   **tout son contenu** (pas le dossier lui-même) et glissez-le dans la page.
   Attendez que tous les fichiers apparaissent, puis **Commit changes**.

Vérifiez que `manage.py` est bien à la racine du dépôt (pas dans un sous-dossier).

> Le fichier `.gitignore` commence par un point : sur Mac il est caché. Ce n'est
> pas grave s'il ne part pas.

---

## 2. Le mettre en ligne sur PythonAnywhere (gratuit, sans carte bancaire)

Votre site aura l'adresse **https://VOTRE-NOM.pythonanywhere.com**.
Dans tout ce qui suit, remplacez `VOTRE-NOM` par votre nom d'utilisateur
PythonAnywhere et `VOTRE-GITHUB` par votre nom GitHub.

### a. Créer le compte
https://www.pythonanywhere.com → **Pricing & signup** → **Create a Beginner account** (gratuit).
Le nom d'utilisateur choisi deviendra l'adresse du site.

### b. Récupérer le code et l'installer
Onglet **Consoles** → **Bash**. Une fenêtre noire s'ouvre. Tapez ces lignes
une par une (Entrée après chacune) :

```bash
git clone https://github.com/VOTRE-GITHUB/brest-a-la-loupe.git
cd brest-a-la-loupe
mkvirtualenv brest --python=python3.12
pip install -r requirements.txt
python manage.py collectstatic --noinput
```

Si `python3.12` est refusé, remplacez par `python3.11` (et choisissez la même
version à l'étape c).

### c. Créer l'application web
1. Onglet **Web** → **Add a new web app** → **Next**.
2. Choisissez **Manual configuration** (⚠️ pas « Django », qui créerait un projet vide).
3. Choisissez **Python 3.12** → **Next**.

Sur la page de configuration qui s'ouvre :

- **Code** → *Source code* : `/home/VOTRE-NOM/brest-a-la-loupe`
- **Virtualenv** : tapez `brest` et validez.
- **Static files** : URL `/static/` et Directory `/home/VOTRE-NOM/brest-a-la-loupe/staticfiles`
- **Code** → cliquez sur le lien du **WSGI configuration file**. Effacez **tout**
  le contenu et collez ceci, puis **Save** :

```python
import os
import sys

chemin = "/home/VOTRE-NOM/brest-a-la-loupe"
if chemin not in sys.path:
    sys.path.insert(0, chemin)

os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
# Mettez ici une longue phrase au hasard, gardée secrète :
os.environ["DJANGO_SECRET_KEY"] = "changez-moi-par-une-longue-phrase-au-hasard"

from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
```

### d. Lancer
Revenez dans l'onglet **Web**, cliquez le gros bouton vert **Reload**,
puis ouvrez **https://VOTRE-NOM.pythonanywhere.com**. C'est ce lien que vous partagez.

### e. À savoir
- Compte gratuit : PythonAnywhere met le site en pause s'il n'est pas prolongé.
  Allez de temps en temps dans l'onglet **Web** et cliquez sur le bouton
  **Run until … from today** (vous recevez un e-mail avant l'échéance).
- Si la page affiche une erreur : onglet **Web** → **Error log** (en bas de la
  liste des fichiers de log) dit ce qui ne va pas.

### Mettre à jour le site après une modification
Modifiez les fichiers sur GitHub, puis dans une console Bash de PythonAnywhere :

```bash
cd ~/brest-a-la-loupe
workon brest
git pull
python manage.py collectstatic --noinput
```

Puis **Reload** dans l'onglet **Web**.

---

## Option B : Render (gratuit aussi)

Plus automatique (le site se met à jour tout seul à chaque modification sur
GitHub), mais en gratuit le site s'endort après 15 minutes sans visite : le
visiteur suivant attend environ une minute.

1. Créez un compte sur https://render.com avec **Sign in with GitHub**.
2. **New** → **Blueprint** → choisissez le dépôt `brest-a-la-loupe`.
   Render lit le fichier `render.yaml` et prépare tout. **Apply**.
3. Attendez la fin du déploiement. L'adresse ressemble à
   `https://brest-a-la-loupe.onrender.com`.

---

## Modifier les indices
Les titres, indices et positions des 4 scènes cachées sont dans `carte/views.py`.
