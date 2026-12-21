# Dellusi

Carte de fidélité digitale pour les commerces de quartier au Sénégal (barbiers, salons, cafés, restaurants, boutiques).

- Site : https://daarammw.github.io/dellusi/
- `index.html` + `app.js` : l'application (commerçant et client).
- `config.js` : configuration Firebase du projet.
- `firestore.rules` : règles de sécurité à coller dans Firebase.
- `CAHIER_DES_CHARGES.md` : ce que l'application doit faire.

Données : Firebase (Authentication + Firestore).
- Commerçant : connexion par numéro WhatsApp + code secret à 6 chiffres.
- Client : pas de compte, connexion anonyme sur son téléphone, inscription par le QR du comptoir (`?s=<id du commerce>`).
