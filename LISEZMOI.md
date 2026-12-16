# Faire-part en ligne — Mariage Mamadou & Dieynaba

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | Le faire-part (structure de la page) |
| `style.css` | L'apparence du faire-part |
| `script.js` | Le fonctionnement. **Le numéro WhatsApp des confirmations se règle en haut (`const WHATSAPP`).** |
| `config.js` | Lien du Google Form, horaires, adresses, coordonnées GPS, contacts |
| `images/` | `couple-1.jpg` (photo d'accueil + aperçu WhatsApp), `couple-2.jpg` à `couple-7.jpg` (galerie), `album-1.jpg`, `album-2.jpg`… (album photo) |
| `audio/` | `musique.m4a` (musique de fond en boucle ; un MP3 marche aussi, en changeant le nom dans `index.html` et `script.js`) |

Astuce : ouvrir `index.html?apercu` saute l'écran d'ouverture (pratique pour vérifier une modification).

## Recevoir les réponses : Google Form (sans base de données)
Le formulaire « Confirmez votre présence » est relié au Google Form
https://docs.google.com/forms/d/e/1FAIpQLSdqjYvLahoYOt3zSxujVI91M9LExSBkqjZ7PFu4N6oSzOttQA/viewform
(lien prérempli dans `config.js`). Les réponses arrivent dans l'onglet **Réponses** du formulaire ;
l'icône Google Sheets de cet onglet les met dans un tableau.

Important : ne renommez pas, ne supprimez pas et ne changez pas le type des 5 questions
(toutes en « Réponse courte », sauf le petit mot en « Paragraphe »), et n'activez pas la
collecte des adresses e-mail, sinon les réponses du site ne seraient plus enregistrées.
Si vous recréez le formulaire, refaites le lien prérempli :

1. Sur https://forms.google.com, créer un formulaire vierge avec **5 questions de type « Réponse courte »**
   (« Paragraphe » pour le message) :
   Nom · Téléphone · Présence · Nombre de personnes · Message.
   Il ne faut pas activer la collecte des adresses e-mail.
2. Menu **⋮** (en haut à droite) → **Obtenir le lien prérempli**.
3. Remplir chaque question avec son mot-clé, en majuscules :
   `NOM` · `TELEPHONE` · `PRESENCE` · `NOMBRE` · `MESSAGE`
4. Cliquer sur **Obtenir le lien** → **Copier le lien**.
5. Coller ce lien dans `config.js`, à la ligne `GOOGLE_FORM_LIEN_PREREMPLI: ""`.
6. Dans l'onglet **Réponses** du formulaire, cliquer sur l'icône Google Sheets pour avoir le tableau.

Pour compter les personnes attendues dans Google Sheets :
- le 23 : `=SOMME.SI(D:D;"*23*";E:E)` · le 24 : `=SOMME.SI(D:D;"*24*";E:E)` · absents : `=NB.SI(D:D;"Absent*")`
  (D = colonne Présence, E = colonne Nombre de personnes ; adapter si l'ordre diffère).

## Mise en ligne (GitHub Pages)
Le site est publié sur **https://olele17.github.io/DIEY/** depuis la branche `main`
du dépôt https://github.com/olele17/DIEY. Chaque envoi (push) sur `main` met le site
à jour en une à deux minutes.

## Photos privées de l'album (code d'accès)
Les photos 2, 3, 4 et 6 sont **chiffrées** dans `images/prive/album-N.bin` : sans le code,
le fichier est illisible, même téléchargé. Sur le site, elles apparaissent comme des cases
« Privée » ; le code les déchiffre dans le navigateur de l'invité (le code est retenu
jusqu'à la fermeture de l'onglet).
Les originaux sont gardés dans `_originaux_prives/` (dossier non publié sur GitHub).
Pour changer le code ou la liste des photos privées, demandez à refaire le chiffrement
(la liste est aussi dans `script.js`, constante `PRIVEES`).
