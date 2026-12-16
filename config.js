// =====================================================================
//  Configuration du site — Mariage Mamadou & Dieynaba
//  C'est le SEUL fichier à modifier pour mettre à jour les informations.
// =====================================================================
window.APP_CONFIG = {
  // ===================================================================
  //  CONFIRMATIONS DE PRÉSENCE → GOOGLE FORM (aucun serveur à gérer)
  //  Collez ici le « lien prérempli » de votre Google Form, obtenu en
  //  remplissant chaque question avec son mot-clé :
  //    NOM · TELEPHONE · PRESENCE · NOMBRE · MESSAGE
  //  (marche à suivre détaillée dans LISEZMOI.md)
  // ===================================================================
  GOOGLE_FORM_LIEN_PREREMPLI: "https://docs.google.com/forms/d/e/1FAIpQLSdqjYvLahoYOt3zSxujVI91M9LExSBkqjZ7PFu4N6oSzOttQA/viewform?usp=pp_url&entry.2005620554=NOM&entry.1045781291=TELEPHONE&entry.1065046570=PRESENCE&entry.1166974658=NOMBRE&entry.1945655778=MESSAGE",

  // Le numéro WhatsApp des confirmations se règle en haut de script.js (constante WHATSAPP).

  // Titre utilisé dans les messages WhatsApp et dans l'agenda
  EVENT_TITLE: "Mariage Mamadou & Dieynaba",
  DATE_23_LABEL: "Le 23 janvier",
  DATE_24_LABEL: "Le 24 janvier",

  // Heure de début du compte à rebours si l'heure du Jour 1 n'est pas encore connue
  COMPTE_A_REBOURS_HEURE: "10:00",

  // ===================================================================
  //  HORAIRES ET LIEUX
  //  heure_debut / heure_fin : format "HH:MM" (heure de Dakar), ex. "16:00".
  //    Laissez vide si inconnu : la journée entière sera ajoutée à l'agenda.
  //  adresse   : adresse exacte (affichée + utilisée pour Google Maps et Waze).
  //  lien_maps : (facultatif) lien Google Maps exact, prioritaire pour Google Maps.
  //  lat / lng : (recommandé) coordonnées GPS exactes. Elles garantissent que
  //    Google Maps ET Waze pointent exactement au bon endroit.
  //    Pour les obtenir : Google Maps > clic droit sur le lieu > cliquer sur
  //    les deux nombres affichés (ex. 14.7645, -17.3412) pour les copier.
  //  recherche : utilisé SEULEMENT tant qu'aucune adresse/coordonnée n'est
  //    renseignée (les boutons mènent alors au quartier, pas au lieu exact).
  // ===================================================================
  JOURS: [
    {
      titre: "Jour 1",
      date: "2027-01-23",
      lieu: "Jaxaay",
      heure_debut: "",   // À COMPLÉTER
      heure_fin: "",     // À COMPLÉTER
      adresse: "",       // À COMPLÉTER
      lien_maps: "",
      lat: 14.768612,     // Jaxaay — localisation exacte
      lng: -17.281401,
      recherche: "Jaxaay, Sénégal",
    },
    {
      titre: "Jour 2",
      date: "2027-01-24",
      lieu: "ZAC Mbao",
      heure_debut: "",   // À COMPLÉTER
      heure_fin: "",     // À COMPLÉTER
      adresse: "",       // À COMPLÉTER
      lien_maps: "",
      lat: 14.746366,     // ZAC Mbao — localisation exacte
      lng: -17.300167,
      recherche: "ZAC Mbao, Sénégal",
    },
  ],

  // ===================================================================
  //  CONTACTS — numéro au format 221XXXXXXXXX
  //  Un contact sans nom ou sans numéro valide n'est pas affiché.
  // ===================================================================
  //  Vous pouvez remplacer « Contact Jaxaay » par le prénom de la personne.
  CONTACTS: [
    { nom: "Contact Jaxaay",   role: "Jour 1 · Samedi 23 janvier",   numero: "221779056049" },
    { nom: "Contact ZAC Mbao", role: "Jour 2 · Dimanche 24 janvier", numero: "221773342262" },
    { nom: "Contact ZAC Mbao", role: "Jour 2 · Dimanche 24 janvier", numero: "221787346715" },
  ],
};
