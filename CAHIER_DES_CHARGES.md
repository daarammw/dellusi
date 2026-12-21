# Dellusi — cahier des charges (version 1)

Dellusi est une plateforme de carte de fidélité digitale pour les commerces de quartier au Sénégal : barbiers, salons de coiffure, cafés, restaurants, boutiques. Le commerçant paie un abonnement mensuel. Ses clients utilisent la carte gratuitement, sans installer d'application.

Le fichier `index.html` joint est une démo (données dans le navigateur seulement). Il montre l'apparence et les écrans voulus : s'en inspirer pour l'interface, mais tout refaire avec un vrai backend.

Le porteur du projet ne sait pas coder : explique chaque étape qu'il doit faire lui-même (création de comptes, clés, déploiement) en phrases simples, une étape à la fois.

## Rôles

1. **Admin (le propriétaire de Dellusi)** : voit tous les commerçants, leur abonnement (actif, en essai, impayé), peut suspendre un compte.
2. **Commerçant** : crée son compte, configure sa carte, gère ses clients, donne des tampons, règle ses messages.
3. **Client final** : obtient sa carte en scannant le QR du comptoir, voit ses tampons. Pas de compte ni de mot de passe : accès par lien personnel enregistré sur son téléphone.

## Fonctions — version 1 (à livrer d'abord)

### Commerçant
- Le site ressemble à une application de téléphone. Premier écran : logo Dellusi, une phrase, deux gros boutons « Créer un compte » et « Se connecter ». Rien d'autre.
- Connexion sans mot de passe : le commerçant écrit le numéro WhatsApp de son commerce et reçoit un code à 6 chiffres par WhatsApp (ou SMS) pour confirmer. Il reste connecté sur son téléphone jusqu'à « Se déconnecter » (menu 3 traits).
- Seul le commerçant crée un compte. Les clients n'en créent jamais.
- Inscription en 2 étapes, avec « 15 jours d'essai gratuit, aucun paiement maintenant » bien visible :
  1. Mon commerce : ce qu'il vend (barbier, salon, café, restaurant, boutique, autre), nom du commerce, numéro WhatsApp, prénom, nom, quartier et ville (pas de mot de passe : connexion par code WhatsApp).
  2. Ma carte : après combien de visites le client gagne son cadeau (choix libre de 3 à 20, avec boutons − et +), le cadeau, la couleur, le logo (upload).
- Le bouton final « Commencer mes 15 jours gratuits » lance l'essai.
- Une fois connecté, le commerçant ne voit plus jamais la page d'accueil publique ni « Créer un compte ». Disposition de son application (comme une appli de téléphone) :
  - En haut : la photo (logo) et le nom de son commerce à gauche ; à droite, un bouton menu à 3 traits qui ouvre un petit menu avec le nom Dellusi, « Voir comme un client » et « Se déconnecter ».
  - En bas : une barre fixe à 4 onglets : « Accueil », « Clients », « Code QR », « Profil ».
  - Accueil : les chiffres en haut (clients, tampons, récompenses, à relancer), puis « Donner un tampon » (recherche + nouveaux inscrits).
  - Clients : la liste des clients.
  - Code QR : l'affiche du comptoir avec le QR d'inscription.
  - Profil : en haut, la photo du commerce, son nom et « Changer la photo » ; dessous, « Essai gratuit : X jours restants » ; puis une liste de 3 options, chacune ouvre sa propre page avec une petite flèche retour en haut : « Mes informations » (toutes les infos et la carte, modifiables), « Messages automatiques », « Proximité » (cloche, 50 m ou 100 m, message).
- Le commerçant n'écrit jamais les clients lui-même : ils s'inscrivent seuls par le QR. Chaque inscription arrive comme une demande dans « Inscriptions à valider » (en haut de l'Accueil). Le commerçant clique « Valider » (le client entre dans sa liste de clients) ou « Non ». Un client non validé n'apparaît ni dans la liste ni dans les chiffres.
- Page « QR du comptoir » : affiche imprimable en PDF avec le QR d'inscription du commerce.
- Donner un tampon : recherche d'un client par nom ou numéro, bouton « +1 tampon » ; scan du QR de la carte du client avec l'appareil photo du téléphone.
- Quand la carte est pleine : la récompense s'affiche, le commerçant la marque « utilisée », la carte repart à zéro (l'historique est gardé).
- Liste des clients : tampons, dernier passage, état (fidèle / à relancer / récompense disponible), bouton WhatsApp.
- Parrainage : quand son inscription est validée, le client reçoit un code de parrainage (ex. MOUSSA-7957) dans un message et sur sa carte, avec un bouton « Partager mon code » (WhatsApp). Sous le code, un espace « Mes parrainages » montre ses résultats : amis inscrits, amis venus, tampons gagnés, et la liste de ses amis avec leur état (en attente, inscrit, venu). Un ami entre ce code en s'inscrivant ; à son premier tampon, l'ami et le parrain reçoivent chacun 1 tampon en plus, et le parrain reçoit un message.
- Tableau de bord : nombre de clients, tampons de la semaine, récompenses données, clients à relancer.

### Client final
- Le lien et le QR du comptoir mènent directement à la page d'inscription de CE commerce (jamais à l'écran « Se connecter / Créer un compte »).
- Le client ne crée jamais de compte et n'a pas de mot de passe. Il scanne le QR du comptoir avec l'appareil photo ; Safari (ou Chrome) ouvre directement la page d'inscription du commerce, qui demande seulement : prénom, nom, numéro WhatsApp, date d'anniversaire (facultative), code de parrainage d'un ami (facultatif). Sa carte s'affiche « En attente de validation », puis s'active quand le commerçant valide.
- À chaque tampon, le client reçoit un message : « +1 tampon chez {commerce} ! Tu as X/Y. Encore Z pour : {cadeau}. » Et quand la carte est pleine, un message pour le cadeau.
- Bouton « Je suis venu aujourd'hui : demander mon tampon » sur la carte du client. La demande apparaît chez le commerçant dans « Demandes de tampon » (en haut de l'Accueil, avec notification) ; il clique « Valider » (le tampon est ajouté et le client reçoit un message) ou « Non ». Une seule demande par client et par jour.
- Après l'inscription, le client arrive dans son espace : « Bonjour {prénom} », sa carte avec les tampons, le bouton de demande de tampon, son code de parrainage, ses messages et l'historique. Il ne voit jamais « Se connecter » ni « Créer un compte ». Son espace reste ouvert sur son téléphone (lien personnel enregistré) ; s'il change de téléphone, il rescanne le QR et écrit son numéro pour retrouver sa carte.
- Page carte (mobile) : nom du commerce, logo, tampons, récompense, QR de sa carte, ses messages reçus, historique, lien de parrainage à partager.

### Messages (version 1 = semi-automatique)
- Règles par commerçant : relance après X jours sans visite, fêtes (Tabaski, Korité, Noël, Nouvel An), anniversaire. Texte modifiable avec variables {prenom}, {tampons}, {commerce}.
- Chaque matin, la plateforme prépare la liste des messages du jour. Le commerçant les envoie en un clic chacun (lien wa.me avec le texte déjà rempli).

## Fonctions — version 2 (après les premiers clients payants)
- Envoi automatique des messages par l'API WhatsApp Business (Meta, payante par conversation) ou par un fournisseur SMS au Sénégal.
- Carte dans Apple Wallet et Google Wallet, avec mise à jour des tampons. Apple demande un compte Apple Developer payant pour signer les cartes ; Google Wallet demande un compte émetteur.
- Alerte de proximité : le commerçant active une cloche et choisit 50 m ou 100 m. Quand la cloche est activée, chaque client qui passe dans ce rayon reçoit le message tout seul, sans action du commerçant (lieux enregistrés dans la carte Wallet, message sur l'écran verrouillé). Dans la v1, la cloche et le message sont déjà réglables, l'envoi réel arrive avec Wallet.
- Paiement de l'abonnement par Wave et Orange Money via un agrégateur de paiement sénégalais, avec relance automatique en cas d'impayé.
- Plusieurs boutiques pour un même commerçant.

## Abonnements (prix à confirmer par le propriétaire)
- Démarrage : 5 000 F CFA / mois — 1 carte, 200 clients, messages en un clic.
- Pro : 10 000 F CFA / mois — clients illimités, parrainage, messages automatiques (v2), proximité (v2).
- Plusieurs boutiques : 25 000 F CFA / mois — jusqu'à 5 points de vente.
- 15 jours d'essai gratuit.

## Technique conseillée
- Application web responsive (priorité téléphone), en français, avec quelques textes en wolof.
- Next.js + Supabase (base de données, comptes, stockage des logos) + hébergement Vercel. Tous ont une offre gratuite pour commencer.
- Sécurité : chaque commerçant ne voit que ses propres clients (Row Level Security dans Supabase). Les numéros de téléphone des clients ne sont jamais visibles par un autre commerçant.
- Fuseau horaire : Africa/Dakar. Monnaie : F CFA.
- Couleurs de marque : bleu #0B4DFF, bleu nuit #06215F, blanc, jaune #FFD21F en accent. Police Montserrat.

## Ordre de travail demandé
1. Créer le projet, la base de données et la connexion des commerçants.
2. Réglages de la carte + page d'inscription client par QR + page carte client.
3. Donner un tampon (recherche puis scan), récompense, historique.
4. Liste des clients, tableau de bord, parrainage.
5. Messages du jour en un clic.
6. Page d'accueil publique avec les abonnements.
7. Déploiement sur Vercel, avec un nom de domaine plus tard.

Après chaque étape : montrer le résultat, expliquer comment le tester sur un téléphone, et attendre la validation avant de continuer.
