# Faire-part en ligne — Mariage Mamadou & Dieynaba

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | Le faire-part (structure de la page) |
| `style.css` | L'apparence du faire-part |
| `script.js` | Le fonctionnement. **Le numéro WhatsApp des confirmations se règle en haut (`const WHATSAPP`).** |
| `config.js` | Lien du Google Form, horaires, adresses, coordonnées GPS, contacts |
| `images/` | `faire-part.jpg` (décor du faire-part d'ouverture, déjà en place), `couple-1.jpg` (photo d'accueil + aperçu WhatsApp), `couple-2.jpg` à `couple-7.jpg` (galerie), `album-1.jpg`, `album-2.jpg`… (album photo) |
| `audio/` | `musique.mp3` (musique de fond, facultative) |

Astuce : ouvrir `index.html?apercu` saute l'écran d'ouverture (pratique pour vérifier une modification).

## Recevoir les réponses : Google Form (sans base de données)
Les réponses du formulaire « Confirmez votre présence » arrivent dans un Google Form,
et donc dans un tableau Google Sheets. Aucun serveur ni base de données à gérer.

1. Sur https://forms.google.com, créer un formulaire vierge avec **5 questions de type « Réponse courte »**
   (« Paragraphe » pour le message) :
   Nom · Téléphone · Présence · Nombre de personnes · Message.
   Aucune question ne doit être obligatoire, et il ne faut pas activer la collecte des adresses e-mail.
2. Menu **⋮** (en haut à droite) → **Obtenir le lien prérempli**.
3. Remplir chaque question avec son mot-clé, en majuscules :
   `NOM` · `TELEPHONE` · `PRESENCE` · `NOMBRE` · `MESSAGE`
4. Cliquer sur **Obtenir le lien** → **Copier le lien**.
5. Coller ce lien dans `config.js`, à la ligne `GOOGLE_FORM_LIEN_PREREMPLI: ""`.
6. Dans l'onglet **Réponses** du formulaire, cliquer sur l'icône Google Sheets pour avoir le tableau.

Pour compter les personnes attendues dans Google Sheets :
- le 23 : `=SOMME.SI(D:D;"*23*";E:E)` · le 24 : `=SOMME.SI(D:D;"*24*";E:E)` · absents : `=NB.SI(D:D;"Absent*")`
  (D = colonne Présence, E = colonne Nombre de personnes ; adapter si l'ordre diffère).

## Mise en ligne
Le site est fait de fichiers simples (HTML, CSS, JS, images) : il suffit de déposer
tout le dossier sur un hébergeur gratuit (Netlify Drop, Vercel, GitHub Pages…).
Ensuite, dans `index.html`, remplacer `images/couple-1.jpg` de la balise `og:image`
par l'adresse complète de l'image en ligne (nécessaire pour l'aperçu WhatsApp).
