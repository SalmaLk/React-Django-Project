# StagePro — Cahier des Charges
> **Plateforme de Gestion des Stages Universitaires**
> Version 1.0 · Avril 2026 · Statut : Soumis pour développement (Antigravity IDE)

---

## Instructions pour l'agent IA

> Tu es chargé de développer la plateforme **StagePro** selon les spécifications ci-dessous.
> Respecte scrupuleusement chaque section. En cas d'ambiguïté, réfère-toi au **glossaire (section 15)**.
> L'ordre des sections reflète les priorités : commence toujours par l'architecture (3) et les modèles de données (4) avant le frontend.

---

## 1. Introduction et contexte

### 1.1 Présentation générale

StagePro est une plateforme numérique complète pour la gestion des stages académiques dans les établissements d'enseignement supérieur. Elle connecte trois acteurs : **étudiants**, **entreprises** et **équipes pédagogiques** (chefs de département, administration).

Elle couvre l'intégralité du cycle de vie d'un stage : publication de l'offre → candidature → convention → rapport → évaluation finale.

### 1.2 Problèmes à résoudre

- Gestion manuelle et fragmentée (emails, Excel, papier)
- Manque de visibilité des étudiants sur les offres disponibles
- Délais importants dans la validation des conventions
- Absence de suivi centralisé des performances et évaluations
- Communication inefficace entre les trois acteurs

### 1.3 Objectifs

1. Centraliser et numériser l'ensemble du processus de gestion des stages
2. Offrir une expérience utilisateur moderne, intuitive et professionnelle
3. Réduire les délais de traitement des candidatures et conventions
4. Fournir des tableaux de bord analytiques à chaque niveau hiérarchique
5. Garantir la sécurité et la confidentialité des données personnelles

### 1.4 Périmètre fonctionnel

Le projet comprend **trois produits interconnectés** :

| Produit | Technologie |
|---|---|
| Application web | React (Vite) |
| Application mobile | React Native / Expo |
| API REST backend | Django + DRF |

---

## 2. Acteurs du système et rôles

### 2.1 Tableau des rôles

| Rôle | Description | Accès principal |
|---|---|---|
| **Étudiant** | Cherche un stage. Postule, suit ses candidatures, signe la convention, soumet le rapport. | Offres, Candidatures, Convention, Rapport |
| **Entreprise** | Publie des offres, gère les candidatures, évalue les stagiaires. | Offres, Candidatures, Conventions, Évaluations |
| **Chef de Département** | Valide les conventions et note les rapports de son département. | Conventions, Rapports, Statistiques département |
| **Administrateur** | Accès complet à toutes les données et à la configuration système. | Toutes sections + Configuration |

### 2.2 Permissions — Étudiant

- Consulter et rechercher les offres (avec filtres avancés)
- Postuler à une offre (si profil ≥ 60% et email vérifié)
- Suivre l'état de ses candidatures : `En attente` / `Acceptée` / `Refusée` / `Retirée`
- Retirer une candidature en attente
- Télécharger, signer et uploader la convention de stage
- Soumettre son rapport de stage (PDF ou DOCX, max 10 Mo)
- Consulter son évaluation après publication par l'entreprise
- Gérer son profil : photo, CV, lettre de motivation, compétences
- Recevoir des notifications in-app et email à chaque événement

### 2.3 Permissions — Entreprise

- Créer et gérer le profil entreprise (logo, description, contact)
- Publier, modifier et archiver des offres de stage
- Consulter les candidatures reçues par offre
- Visualiser le CV et la lettre de motivation de chaque candidat
- Accepter ou refuser des candidatures (avec motif optionnel)
- Signer la convention générée automatiquement
- Remplir le formulaire d'évaluation du stagiaire en fin de stage
- Accéder à l'historique des stagiaires accueillis

### 2.4 Permissions — Chef de Département

- Visualiser les conventions en attente de validation (son département uniquement)
- Consulter le PDF de la convention dans une visionneuse intégrée
- Valider ou refuser une convention (motif **obligatoire** si refus)
- Accéder à la liste des étudiants de son département et leur statut
- Télécharger et noter les rapports de stage (/20)
- Consulter les statistiques de placement du département
- Exporter des rapports Excel (notes, placements, évaluations)

### 2.5 Permissions — Administrateur

- CRUD complet sur tous les utilisateurs (activer / désactiver / réinitialiser)
- Gérer les établissements et leurs départements
- Assigner les chefs de département
- Modérer les offres publiées par les entreprises
- Valider ou rejeter les profils d'entreprise
- Accéder à toutes les données de la plateforme
- Configurer les paramètres système (SMTP, templates, domaines)
- Exporter des rapports globaux (CSV, Excel)

---

## 3. Architecture technique

### 3.1 Vue d'ensemble

Architecture **Client-Serveur** avec une API REST centrale. Le backend Django expose des endpoints JSON consommés de manière identique par l'app web React et l'app mobile React Native.

### 3.2 Stack technologique

#### 3.2.1 Backend

| Composant | Technologie | Version | Rôle |
|---|---|---|---|
| Framework principal | Django | 5.x | Logique métier, ORM, admin |
| API REST | Django REST Framework | 3.15+ | Sérialisation, vues, routage API |
| Authentification | djangorestframework-simplejwt | 5.x | JWT access + refresh tokens |
| Base de données | PostgreSQL | 16 | Stockage persistant principal |
| Cache & broker | Redis | 7.x | Cache API + broker Celery |
| Tâches async | Celery | 5.x | Emails, notifications, génération PDF |
| Génération PDF | WeasyPrint | Latest | Génération conventions de stage |
| Stockage fichiers | django-storages + S3 | Latest | CV, conventions, rapports |
| CORS | django-cors-headers | Latest | Autoriser les frontends |
| Filtrage | django-filter | Latest | Filtres avancés sur les listes |

#### 3.2.2 Frontend Web

| Composant | Technologie | Version | Rôle |
|---|---|---|---|
| Framework UI | React | 18.x | Interface utilisateur |
| Build tool | Vite | 5.x | Bundler ultra-rapide |
| Styles | TailwindCSS | 3.x | Utility-first CSS |
| Routing | React Router | v6 | Navigation entre pages |
| État serveur | TanStack Query (React Query) | v5 | Cache, synchronisation API |
| État global | Zustand | 4.x | Auth, préférences utilisateur |
| Formulaires | React Hook Form + Zod | Latest | Validation côté client |
| Composants UI | shadcn/ui | Latest | Composants accessibles |
| Graphiques | Recharts | 2.x | Statistiques et dashboards |
| Upload fichiers | react-dropzone | Latest | Drag & drop upload |

#### 3.2.3 Application Mobile

| Composant | Technologie | Version | Rôle |
|---|---|---|---|
| Framework | React Native | 0.74+ | iOS & Android natif |
| Environnement | Expo SDK | 52 | Build, OTA, APIs natives |
| Styles | NativeWind | 4.x | TailwindCSS pour RN |
| Navigation | React Navigation | v6 | Stack, tabs, drawer |
| État serveur | TanStack Query | v5 | Même lib que le web |
| Stockage auth | expo-secure-store | Latest | Tokens chiffrés |
| Cache persisté | MMKV | Latest | Cache offline React Query |
| Notifications | expo-notifications | Latest | Push iOS & Android |
| Listes perf. | FlashList | Latest | Listes virtualisées |
| PDF viewer | expo-file-system + WebView | Latest | Visualiser conventions |

### 3.3 Structure des apps Django

| App | Modèles principaux | Responsabilité |
|---|---|---|
| `accounts` | Utilisateur, Étudiant, Entreprise, Chef_de_Département | Auth, profils, permissions |
| `etablissements` | Établissement, Département | Gestion des entités institutionnelles |
| `offres` | Offre_de_Stage | CRUD offres, recherche, filtres |
| `candidatures` | Candidature | Cycle candidature, transitions d'état |
| `conventions` | Convention_de_Stage | Génération PDF, signatures, validation |
| `rapports` | Rapport_de_Stage | Soumission et notation des rapports |
| `evaluations` | Évaluation_de_Stage | Formulaires d'évaluation multi-critères |
| `notifications` | Notification | Centre notif. in-app + email async |

---

## 4. Modèle de données

> **Instruction pour l'agent :** Crée toutes les tables ci-dessous en PostgreSQL avec les contraintes exactes. Génère également les migrations Django correspondantes.

### 4.1 Entité : Utilisateur

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id_utilisateur` | INT | PK, AUTO_INCREMENT | Identifiant unique |
| `courriel` | VARCHAR(255) | UNIQUE, NOT NULL | Utilisé comme identifiant de connexion |
| `mot_de_passe_hache` | VARCHAR(255) | NOT NULL | Hashé via bcrypt (coût 12) |
| `role` | ENUM | NOT NULL | `Étudiant` \| `Entreprise` \| `Chef_Departement` \| `Admin` |
| `is_verified` | BOOLEAN | DEFAULT false | Email vérifié avant accès |
| `cree_le` | DATETIME | DEFAULT NOW() | Date de création du compte |
| `mis_a_jour_le` | DATETIME | ON UPDATE NOW() | Dernière modification |

### 4.2 Entité : Offre_de_Stage

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id_offre` | INT | PK | Identifiant unique |
| `id_entreprise` | INT | FK → Entreprise | Entreprise publiant l'offre |
| `titre` | VARCHAR(255) | NOT NULL, indexé full-text | Intitulé du poste |
| `description` | TEXT | NOT NULL, min 100 chars | Détail des missions |
| `exigences` | TEXT | NULLABLE | Compétences requises |
| `date_debut` | DATE | NOT NULL | Début du stage |
| `date_fin` | DATE | NOT NULL, > date_debut | Fin du stage |
| `duree_semaines` | INT | Calculé auto | Calculé à la sauvegarde |
| `localisation` | VARCHAR(255) | NOT NULL | Ville ou 'Télétravail' |
| `teletravail` | BOOLEAN | DEFAULT false | Stage en télétravail |
| `domaine` | VARCHAR(100) | NOT NULL | Informatique, Finance, etc. |
| `gratification` | DECIMAL(10,2) | NULLABLE | MRU par mois |
| `places_disponibles` | INT | DEFAULT 1, MIN 1 | Décrémenté à l'acceptation |
| `statut` | ENUM | DEFAULT 'Active' | `Active` \| `Fermée` \| `Archivée` |
| `publie_le` | DATETIME | DEFAULT NOW() | Date de publication |

### 4.3 Entité : Candidature

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id_candidature` | INT | PK | Identifiant unique |
| `id_etudiant` | INT | FK → Étudiant | Étudiant candidat |
| `id_offre` | INT | FK → Offre | Offre ciblée |
| `postule_le` | DATETIME | DEFAULT NOW() | Date de soumission |
| `statut` | ENUM | DEFAULT 'En_attente' | `En_attente` \| `Acceptée` \| `Refusée` \| `Retirée` |
| `texte_lettre_motivation` | TEXT | NULLABLE | Lettre en texte ou URL fichier |
| *(UNIQUE)* | | `id_etudiant + id_offre` | Un étudiant ne postule qu'une fois par offre |

### 4.4 Entité : Convention_de_Stage

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id_convention` | INT | PK | Identifiant unique |
| `id_candidature` | INT | FK UNIQUE → Candidature | Une convention par candidature acceptée |
| `url_fichier` | VARCHAR(255) | NOT NULL | URL S3 du PDF généré |
| `statut` | ENUM | DEFAULT 'En_attente_validation' | `En_attente_validation` \| `Validée` \| `Refusée` |
| `valide_par_chef_departement_id` | INT | FK NULLABLE → Chef | Chef ayant validé |
| `date_validation` | DATETIME | NULLABLE | Date de validation ou refus |
| `signe_par_etudiant_le` | DATETIME | NULLABLE | Timestamp signature étudiant |
| `signe_par_entreprise_le` | DATETIME | NULLABLE | Timestamp signature entreprise |
| `motif_refus` | TEXT | NULLABLE | Motif obligatoire si refus |
| `numero_convention` | VARCHAR(50) | UNIQUE | Format : `CONV-YYYY-NNNN` |

---

## 5. Spécifications de l'API REST

### 5.1 Conventions générales

- **Base URL :** `https://api.stagepro.mr/api/v1/`
- **Format :** JSON (`Content-Type: application/json`)
- **Authentification :** `Bearer <JWT>` dans le header `Authorization`
- **Pagination :** `?page=1&page_size=12` (défaut : 12)
- **Erreurs :** `{"error": "message", "code": "ERROR_CODE"}`
- **Versioning :** `/api/v1/` — toujours inclus dans l'URL

### 5.2 Auth & Utilisateurs

| Méthode | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register/` | Non | Inscription — choisir rôle au signup |
| POST | `/auth/login/` | Non | Connexion → retourne access + refresh tokens |
| POST | `/auth/refresh/` | Non | Rafraîchir l'access token (rotation activée) |
| POST | `/auth/logout/` | Oui | Blacklister le refresh token |
| POST | `/auth/verify-email/` | Non | Valider email via token URL |
| POST | `/auth/password-reset/` | Non | Demander reset (envoi email) |
| POST | `/auth/password-reset/confirm/` | Non | Confirmer nouveau mot de passe |
| GET | `/auth/me/` | Oui | Profil de l'utilisateur connecté |
| PATCH | `/auth/me/` | Oui | Modifier son propre profil |
| GET | `/etudiants/{id}/` | Oui | Détail profil étudiant |
| GET | `/entreprises/{id}/` | Oui | Détail profil entreprise |

### 5.3 Offres de stage

| Méthode | Endpoint | Rôle autorisé | Description |
|---|---|---|---|
| GET | `/offres/` | Tous | Liste paginée avec filtres et recherche |
| POST | `/offres/` | Entreprise | Créer une nouvelle offre |
| GET | `/offres/{id}/` | Tous | Détail d'une offre |
| PUT | `/offres/{id}/` | Entreprise (propriétaire) | Modifier une offre |
| PATCH | `/offres/{id}/statut/` | Entreprise (propriétaire) | Changer statut |
| DELETE | `/offres/{id}/` | Entreprise ou Admin | Archiver (soft delete) |
| GET | `/offres/mes-offres/` | Entreprise | Offres de l'entreprise connectée |
| GET | `/offres/recommandees/` | Étudiant | Offres recommandées selon profil |
| GET | `/offres/?search=&domaine=&duree_min=&gratification_min=&localisation=&statut=` | Tous | Filtres disponibles |

### 5.4 Candidatures

| Méthode | Endpoint | Rôle autorisé | Description |
|---|---|---|---|
| POST | `/candidatures/` | Étudiant | Postuler à une offre |
| GET | `/candidatures/mes-candidatures/` | Étudiant | Ses propres candidatures |
| GET | `/candidatures/offre/{id}/` | Entreprise | Candidats pour une offre |
| GET | `/candidatures/{id}/` | Étudiant (sien) / Entreprise | Détail d'une candidature |
| PATCH | `/candidatures/{id}/statut/` | Entreprise | Accepter / Refuser |
| DELETE | `/candidatures/{id}/` | Étudiant (si En_attente) | Retirer sa candidature |

### 5.5 Conventions de stage

| Méthode | Endpoint | Rôle autorisé | Description |
|---|---|---|---|
| GET | `/conventions/` | Tous (filtrée par rôle) | Liste des conventions accessibles |
| GET | `/conventions/{id}/` | Concernés + Chef/Admin | Détail + URL PDF (signée 15 min) |
| POST | `/conventions/{id}/signer-etudiant/` | Étudiant (concerné) | Upload PDF signé par l'étudiant |
| POST | `/conventions/{id}/signer-entreprise/` | Entreprise (concernée) | Confirmation signature entreprise |
| POST | `/conventions/{id}/valider/` | Chef de Département | Valider la convention |
| POST | `/conventions/{id}/refuser/` | Chef de Département | Refuser + motif obligatoire |
| GET | `/conventions/{id}/download/` | Concernés + Chef/Admin | Télécharger PDF final |
| GET | `/conventions/en-attente/` | Chef de Département | File de validation du département |

### 5.6 Rapports et évaluations

| Méthode | Endpoint | Rôle autorisé | Description |
|---|---|---|---|
| POST | `/rapports/` | Étudiant | Soumettre rapport (si convention Validée) |
| GET | `/rapports/` | Chef/Admin | Liste des rapports (filtrée département) |
| GET | `/rapports/{id}/` | Étudiant (sien) + Chef/Admin | Télécharger le rapport |
| PATCH | `/rapports/{id}/noter/` | Chef de Département | Attribuer note /20 + commentaire |
| POST | `/evaluations/` | Entreprise | Créer évaluation fin de stage |
| GET | `/evaluations/{id}/` | Étudiant (sien) + Admin | Consulter évaluation |
| GET | `/stats/departement/` | Chef de Département | KPIs du département |
| GET | `/stats/global/` | Admin | KPIs globaux de la plateforme |

---

## 6. Spécifications fonctionnelles détaillées

### 6.1 Authentification et gestion des comptes

#### 6.1.1 Inscription

- L'utilisateur choisit son rôle lors de l'inscription (`Étudiant` ou `Entreprise` — les rôles `Chef` et `Admin` sont créés par l'Admin)
- Champs obligatoires : adresse email, mot de passe (min 8 caractères, 1 majuscule, 1 chiffre), confirmation mot de passe, rôle
- Un email de vérification est envoyé immédiatement après inscription (tâche Celery)
- Le compte est **inactif** jusqu'à vérification de l'email
- Après vérification, l'utilisateur est invité à compléter son profil

#### 6.1.2 Connexion et tokens JWT

- Access token : durée de vie **15 minutes**
- Refresh token : durée de vie **7 jours**, rotation activée (nouveau refresh token émis à chaque refresh)
- L'ancien refresh token est blacklisté après rotation
- **Web :** tokens stockés en mémoire (access) + httpOnly cookie (refresh)
- **Mobile :** tokens stockés dans `expo-secure-store` (chiffré)

#### 6.1.3 Complétion du profil

Un indicateur de complétion (0–100%) est affiché. La candidature est **bloquée** si profil < 60%.

Champs requis pour 100% :
- **Étudiant :** photo, prénom, nom, téléphone, adresse, département, niveau académique, CV uploadé
- **Entreprise :** logo, nom, description (min 100 chars), adresse, téléphone, site web, nom contact, email contact

### 6.2 Moteur de recherche des offres

#### 6.2.1 Filtres disponibles

| Paramètre | Type | Valeurs possibles | Comportement |
|---|---|---|---|
| `search` | Texte | Chaîne libre | Full-text sur titre + description (GIN index PostgreSQL) |
| `statut` | ENUM | `Active`, `Fermée`, `Archivée` | Filtre exact |
| `domaine` | Liste | Informatique, Finance, Marketing... | Filtre exact ou multi-sélection |
| `duree_min` / `duree_max` | Integer | Nombre de semaines | Filtre sur `duree_semaines` |
| `gratification_min` | Decimal | Montant en MRU | Offres avec gratification >= valeur |
| `localisation` | Texte | Ville ou pays | Recherche partielle insensible à la casse |
| `teletravail` | Boolean | `true` / `false` | Filtre exact |
| `ordering` | Texte | `date_desc`, `gratification_desc`, `pertinence` | Tri des résultats |
| `page` / `page_size` | Integer | Défaut : page=1, page_size=12 | Pagination standard |

### 6.3 Workflow des candidatures

#### 6.3.1 Règles de soumission

- Un étudiant ne peut postuler qu'une fois par offre (contrainte UNIQUE en base)
- Candidature impossible si l'offre est `Fermée` ou `Archivée`
- Candidature impossible si le profil étudiant est < 60%
- Lettre de motivation : saisie en texte dans le formulaire **ou** upload PDF/DOCX

#### 6.3.2 Transitions d'état

| État initial | Action | Acteur | État final | Effet |
|---|---|---|---|---|
| `En_attente` | Accepter | Entreprise | `Acceptée` | Décrémente `places_disponibles`. Si places=0 → offre passe à `Fermée`. Génère convention. |
| `En_attente` | Refuser | Entreprise | `Refusée` | Notification email à l'étudiant avec motif optionnel. |
| `En_attente` | Retirer | Étudiant | `Retirée` | L'étudiant peut se retirer avant décision entreprise. |
| `Acceptée` | — | — | Stable | Impossible de changer après acceptation (historique préservé). |
| `Refusée` | — | — | Stable | L'étudiant peut repostuler à d'autres offres. |

### 6.4 Génération et gestion des conventions

#### 6.4.1 Génération automatique

- Convention PDF générée automatiquement (WeasyPrint) dès qu'une candidature passe à `Acceptée`
- Génération via tâche Celery **asynchrone** (non bloquant)
- Numéro de convention unique au format : `CONV-YYYY-NNNN`
- PDF stocké sur S3 avec nom de fichier UUID
- QR code d'authenticité intégré dans le PDF

#### 6.4.2 Contenu obligatoire du PDF

- Identité complète de l'étudiant (nom, prénom, niveau académique, département)
- Coordonnées de l'établissement et du département
- Identité de l'entreprise (nom, adresse, représentant légal)
- Détail du poste : titre, description des missions, compétences visées
- Période de stage (dates précises + durée en semaines)
- Montant de la gratification mensuelle (ou mention 'non rémunéré')
- Conditions particulières et horaires
- Zones de signature : étudiant, responsable entreprise, chef de département

#### 6.4.3 Cycle de signature (6 étapes)

1. Entreprise accepte la candidature → convention PDF générée → notification étudiant et entreprise
2. Étudiant télécharge le PDF, le signe, re-uploade le PDF signé
3. Entreprise consulte et signe à son tour → upload PDF co-signé ou validation électronique
4. Chef de département consulte le PDF final dans la visionneuse intégrée → Valide ou Refuse (**motif obligatoire si refus**)
5. Si Validée : notification à l'étudiant et l'entreprise. Convention disponible en téléchargement définitif

### 6.5 Rapports et évaluations

#### 6.5.1 Rapport de stage

- Soumission disponible **uniquement** si la convention est en statut `Validée`
- Formats acceptés : PDF, DOCX — taille maximum : **10 Mo**
- Un résumé en texte libre est requis (minimum **200 mots**) en plus du fichier
- Une seule soumission par stage (contrainte UNIQUE `id_etudiant + id_offre`)
- Le chef de département note le rapport sur 20 et peut laisser un commentaire
- La note est visible par l'étudiant **uniquement** après saisie explicite

#### 6.5.2 Évaluation du stagiaire par l'entreprise

| Critère | Échelle | Type | Obligatoire |
|---|---|---|---|
| Compétences techniques | 1 à 5 | Note entière | Oui |
| Qualité du travail rendu | 1 à 5 | Note entière | Oui |
| Autonomie et initiative | 1 à 5 | Note entière | Oui |
| Communication et intégration équipe | 1 à 5 | Note entière | Oui |
| Ponctualité et fiabilité | 1 à 5 | Note entière | Oui |
| Note globale | Calculée automatiquement | Moyenne des 5 critères | Automatique |
| Commentaires libres | Texte | min 50 caractères | Non |
| Recommanderait à d'autres étudiants ? | Oui / Non / Peut-être | Sélection | Oui |

---

## 7. Spécifications Frontend Web (React)

### 7.1 Structure des pages par rôle

#### Pages communes (tous les rôles)

| Page | Route | Description |
|---|---|---|
| Accueil / Landing | `/` | Page publique présentant la plateforme |
| Connexion | `/login` | Formulaire login avec gestion d'erreurs |
| Inscription | `/register` | Choix du rôle + formulaire d'inscription |
| Vérification email | `/verify-email/:token` | Page de confirmation email |
| Réinitialisation MDP | `/reset-password/:token` | Formulaire nouveau mot de passe |
| Profil utilisateur | `/profil` | Modification du profil connecté |
| Notifications | `/notifications` | Centre de notifications in-app |
| 404 | `*` | Page d'erreur personnalisée |

#### Pages Étudiant

| Page | Route | Fonctionnalités clés |
|---|---|---|
| Dashboard | `/dashboard` | Résumé candidatures, alertes convention/rapport, timeline |
| Offres | `/offres` | Liste filtrée, recherche temps réel, badges statut, favoris |
| Détail offre | `/offres/:id` | Description complète, bouton postuler, modal candidature |
| Mes candidatures | `/candidatures` | Kanban statuts, accès convention si accepté |
| Mon stage | `/mon-stage` | Convention, upload rapport, consultation évaluation |

#### Pages Entreprise

| Page | Route | Fonctionnalités clés |
|---|---|---|
| Dashboard | `/dashboard` | Stats offres/candidatures, alertes conventions à signer |
| Mes offres | `/offres` | Liste offres propres, créer/modifier/dupliquer |
| Créer une offre | `/offres/nouvelle` | Formulaire multi-étapes avec aperçu |
| Candidatures offre | `/offres/:id/candidatures` | Kanban ou tableau, fiche candidat, CV intégré |
| Conventions | `/conventions` | File signatures, visionneuse PDF |
| Mes stagiaires | `/stagiaires` | En cours + formulaire évaluation + historique |
| Profil entreprise | `/profil-entreprise` | Logo, description, visibilité |

#### Pages Chef de Département

| Page | Route | Fonctionnalités clés |
|---|---|---|
| Dashboard | `/dashboard` | KPIs département, alertes conventions, rapports en attente |
| Conventions | `/conventions` | File de validation, visionneuse PDF intégrée |
| Étudiants | `/etudiants` | Liste + statut de chaque étudiant (sans stage / en stage / terminé) |
| Rapports | `/rapports` | Liste + visionneuse + saisie note /20 |
| Statistiques | `/statistiques` | Graphiques placement, domaines, évaluations |

### 7.2 Exigences UX/UI

#### Design system

- Palette de couleurs cohérente avec variables CSS globales
- Typographie : police principale lisible, tailles 12–32px, contraste WCAG AA
- Composants réutilisables : `Button`, `Badge`, `Modal`, `Table`, `Card`, `Alert`, `Skeleton`
- États de chargement : squelettes (skeletons) sur toutes les listes
- États vides illustrés : icône + message + action suggérée
- Design responsive : 375px (mobile) → 1920px (desktop)

#### Performance

- Code splitting par route (`React.lazy`)
- Images optimisées (WebP, lazy loading natif)
- Cache React Query : `staleTime` 5 min, `cacheTime` 30 min par défaut
- Score Lighthouse cible : Performance > 85, Accessibility > 90

#### Accessibilité

- Labels sur tous les champs de formulaire
- Navigation clavier complète (focus visible, tab order logique)
- Attributs ARIA sur les composants interactifs
- Contraste de couleur : ratio minimum 4.5:1 (WCAG AA)

---

## 8. Spécifications Application Mobile (React Native)

### 8.1 Structure de navigation

| Niveau | Type | Écrans |
|---|---|---|
| Root | Stack Navigator | Auth (Login, Register, Verify) → App principal |
| App (Étudiant) | Bottom Tabs | Accueil, Offres, Candidatures, Stage, Profil |
| App (Entreprise) | Bottom Tabs | Accueil, Offres, Candidatures, Stagiaires, Profil |
| App (Chef Dépt.) | Bottom Tabs | Accueil, Conventions, Étudiants, Rapports, Stats |
| Détails (tous) | Stack sur chaque onglet | Détail offre, Détail candidature, Visionneuse PDF, etc. |
| Paramètres | Drawer depuis profil | Notifications, Sécurité, À propos, Déconnexion |

### 8.2 Fonctionnalités spécifiques mobile

#### Onboarding

- 3 slides illustrées au premier lancement : "Trouver un stage" / "Gérer les candidatures" / "Suivre son stage"
- Bouton 'Passer' disponible dès le 1er slide
- Mémorisé en AsyncStorage : ne s'affiche qu'une seule fois

#### Notifications push

- Service : Expo Push Notifications (FCM pour Android, APNs pour iOS)
- Demande de permission au 1er lancement (après onboarding)
- Événements notifiés : nouvelle candidature reçue (Entreprise), candidature acceptée/refusée (Étudiant), convention à signer, convention validée, rapport noté, évaluation disponible
- Deep linking : tap sur notification → ouvre l'écran concerné directement

#### Gestion offline

- React Query avec MMKV comme storage persistant
- Mode hors-ligne : lecture des données en cache (offres, candidatures, profil)
- Indicateur visuel 'Mode hors-ligne' dans le header si pas de connexion
- Actions bloquées hors-ligne : postuler, uploader, signer (message d'erreur explicatif)

#### Sécurité mobile

- Tokens JWT stockés dans `expo-secure-store` (chiffré niveau OS)
- Option biométrie (Face ID / Empreinte digitale) pour déverrouiller l'app
- Auto-refresh token en arrière-plan via intercepteur Axios
- Timeout de session : déconnexion automatique après **30 min** d'inactivité

### 8.3 Performance mobile

- Listes virtualisées avec **FlashList**
- Images : `expo-image` avec cache disque et placeholder blur
- Optimistic updates sur les actions rapides (retrait candidature, favoris)
- Taille APK/IPA cible : < 50 Mo

---

## 9. Système de notifications

### 9.1 Types de notifications

| Événement | Destinataire | Canal | Délai |
|---|---|---|---|
| Inscription confirmée | Nouvel utilisateur | Email | Immédiat |
| Email vérifié | Utilisateur | In-app | Immédiat |
| Nouvelle candidature reçue | Entreprise | Email + In-app + Push | Immédiat |
| Candidature acceptée | Étudiant | Email + In-app + Push | Immédiat |
| Candidature refusée | Étudiant | Email + In-app + Push | Immédiat |
| Convention générée | Étudiant + Entreprise | Email + In-app + Push | < 2 min (Celery) |
| Convention à signer (rappel) | Étudiant / Entreprise | Email | J+3 si non signé |
| Convention soumise à validation | Chef de Département | Email + In-app + Push | Immédiat |
| Convention validée | Étudiant + Entreprise | Email + In-app + Push | Immédiat |
| Convention refusée | Étudiant + Entreprise | Email + In-app + Push | Immédiat |
| Rapport noté | Étudiant | Email + In-app + Push | Immédiat |
| Évaluation disponible | Étudiant | Email + In-app + Push | Immédiat |

### 9.2 Centre de notifications in-app

- Icône cloche dans la navbar avec badge compteur (non lues)
- Page dédiée : liste chronologique des notifications
- Actions : marquer comme lu, marquer tout comme lu, supprimer
- Chaque notification est cliquable → redirige vers l'élément concerné
- Préférences : l'utilisateur peut désactiver certains types de notifications

---

## 10. Exigences de sécurité

### 10.1 Authentification et autorisation

- Chaque endpoint vérifie : (1) token JWT valide, (2) rôle autorisé, (3) ownership de l'objet
- Un étudiant ne peut accéder qu'à ses propres candidatures, rapports et convention
- Une entreprise ne peut accéder qu'à ses propres offres et candidatures reçues
- Un Chef de département ne peut valider que les conventions de son département
- Rate limiting : 100 req/min sur `/auth/`, 1000 req/min sur les autres endpoints
- Protection contre la force brute : blocage **15 min** après 5 échecs de connexion

### 10.2 Gestion des fichiers uploadés

- Types autorisés uniquement : `application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `image/jpeg`, `image/png`
- Validation du type MIME côté serveur (pas seulement l'extension)
- Taille maximum : **10 Mo** par fichier
- Noms de fichiers anonymisés en UUID avant stockage
- Stockage sur S3 dans un bucket **privé** — jamais d'accès public direct
- Accès via URLs pré-signées avec expiration **15 minutes**

### 10.3 Protection des données

- HTTPS obligatoire sur tous les environnements (Let's Encrypt en production)
- CORS configuré explicitement : seuls les domaines de la plateforme sont autorisés
- Headers de sécurité HTTP : HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, CSP
- Mots de passe hashés avec **bcrypt** (coût 12)
- Données sensibles jamais enregistrées dans les logs
- Journalisation des actions critiques : connexions, validations, refus (audit trail)

### 10.4 Conformité RGPD

- Politique de confidentialité accessible depuis l'interface
- Consentement explicite lors de l'inscription
- Droit à la suppression du compte (suppression en cascade des données personnelles)
- Export des données personnelles sur demande (format JSON)
- Durée de conservation : données supprimées **3 ans** après la fin du dernier stage

---

## 11. Infrastructure et déploiement

### 11.1 Architecture de production

| Composant | Service | Notes |
|---|---|---|
| Serveur backend | VPS ou EC2 (2 vCPU, 4 Go RAM min) | Gunicorn + Nginx |
| Base de données | PostgreSQL managé (RDS ou Supabase) | Backups automatiques quotidiens |
| Cache / Broker | Redis managé (ElastiCache ou Upstash) | Cluster mode pour prod |
| Stockage fichiers | AWS S3 ou Cloudflare R2 | Bucket privé, CDN pour assets publics |
| Emails transactionnels | SendGrid ou Mailgun | Templates HTML, tracking ouvertures |
| Frontend web | Vercel ou Netlify | Déploiement automatique sur push main |
| Application mobile | Expo EAS Build | OTA updates + stores iOS & Android |
| Monitoring erreurs | Sentry (Python + JS + React Native) | Alertes Slack/email |
| Logs centralisés | Logtail ou Papertrail | Rétention 30 jours |
| Uptime monitoring | BetterUptime ou UptimeRobot | Alertes SMS + email |
| CI/CD | GitHub Actions | Tests + build + déploiement automatisé |

### 11.2 Variables d'environnement requises (Backend Django)

| Variable | Description | Exemple |
|---|---|---|
| `SECRET_KEY` | Clé secrète Django (min 50 chars) | Générée aléatoirement |
| `DEBUG` | Mode debug (false en prod) | `false` |
| `ALLOWED_HOSTS` | Domaines autorisés | `api.stagepro.mr` |
| `DATABASE_URL` | URL de connexion PostgreSQL | `postgresql://user:pass@host:5432/db` |
| `REDIS_URL` | URL de connexion Redis | `redis://:pass@host:6379/0` |
| `AWS_ACCESS_KEY_ID` | Clé AWS pour S3 | `AKIA...` |
| `AWS_SECRET_ACCESS_KEY` | Secret AWS | `...` |
| `AWS_S3_BUCKET_NAME` | Nom du bucket S3 | `stagepro-files-prod` |
| `SENDGRID_API_KEY` | Clé API SendGrid | `SG....` |
| `DEFAULT_FROM_EMAIL` | Email expéditeur | `noreply@stagepro.mr` |
| `FRONTEND_URL` | URL du frontend web | `https://stagepro.mr` |
| `JWT_ACCESS_LIFETIME_MINUTES` | Durée access token | `15` |
| `JWT_REFRESH_LIFETIME_DAYS` | Durée refresh token | `7` |
| `SENTRY_DSN` | DSN Sentry backend | `https://...@sentry.io/...` |

### 11.3 Pipeline CI/CD (GitHub Actions)

1. Push sur branche `feature` → linting (flake8 / ESLint) + tests unitaires
2. Pull Request vers `main` → tests d'intégration + build test
3. Merge vers `main` → déploiement automatique backend (SSH) + frontend (Vercel)
4. Tag de version → build Expo EAS + soumission stores

---

## 12. Stratégie de tests

### 12.1 Tests backend (Django)

| Type | Outil | Couverture cible | Ce qui est testé |
|---|---|---|---|
| Tests unitaires modèles | pytest-django | 100% | Contraintes, validators, méthodes modèles |
| Tests unitaires serializers | pytest-django | 90%+ | Validation, sérialisation, erreurs |
| Tests API (endpoints) | DRF TestCase | 95%+ | Auth, permissions, logique métier, cas limites |
| Tests Celery | pytest + celery worker | 80%+ | Tâches async (emails, PDF, notifications) |
| Tests intégration | pytest | 70%+ | Workflows complets (inscription → stage → rapport) |

### 12.2 Tests frontend web (React)

| Type | Outil | Ce qui est testé |
|---|---|---|
| Tests composants | Vitest + React Testing Library | Rendu, interactions, états, accessibilité |
| Tests hooks | Vitest + renderHook | Logique custom hooks, React Query |
| Tests E2E | Playwright | Flux critiques : inscription, candidature, validation convention |
| Tests accessibilité | axe-core + Playwright | Violations WCAG AA sur pages principales |

### 12.3 Tests mobile (React Native)

- Tests unitaires composants avec Jest + React Native Testing Library
- Tests E2E avec Detox (iOS) + Maestro (Android)
- Tests manuels sur devices réels : iPhone 13, Samsung Galaxy S21 (minimum)
- Tests sur iOS 16+ et Android 12+

---

## 13. Livrables attendus et jalons

### 13.1 Livrables du projet

| Livrable | Format | Description |
|---|---|---|
| Code source backend | Repository Git (Django) | Code documenté, tests inclus, README complet |
| Code source web | Repository Git (React) | Build Vite optimisé, Storybook des composants |
| Code source mobile | Repository Git (React Native/Expo) | Compatible iOS & Android, build EAS configuré |
| Base de données | Script SQL + migrations Django | Schéma complet + données de test (fixtures) |
| Documentation API | Swagger / OpenAPI 3.0 | Auto-générée via drf-spectacular |
| Guide d'installation | `README.md` | Setup local complet en < 30 min |
| Guide de déploiement | `DEPLOYMENT.md` | Procédure production pas à pas |
| Variables d'environnement | `.env.example` | Toutes les variables documentées |
| Tests | Suite pytest + Vitest | Couverture minimum 80% backend, 70% frontend |
| Builds mobiles | APK (Android) + IPA (iOS) | Version testable soumise via EAS |

### 13.2 Jalons recommandés

| Jalon | Contenu | Délai suggéré |
|---|---|---|
| Sprint 0 — Setup | Repos configurés, CI/CD, DB migrée, auth JWT fonctionnelle | Semaine 1 |
| Sprint 1 — Backend core | Apps offres + candidatures complètes avec tests API | Semaines 2–3 |
| Sprint 2 — Conventions & PDF | Génération PDF, workflow signatures, notifications Celery | Semaines 4–5 |
| Sprint 3 — Frontend Web (Étudiant) | Pages offres, candidatures, profil, convention étudiant | Semaines 6–7 |
| Sprint 4 — Frontend Web (Autres rôles) | Vue Entreprise, Chef Département, Admin | Semaines 8–9 |
| Sprint 5 — Application Mobile | Écrans principaux, push notifs, offline, auth biométrie | Semaines 10–12 |
| Sprint 6 — QA & Déploiement | Tests E2E, corrections bugs, déploiement production | Semaines 13–14 |
| Recette finale | Validation fonctionnelle complète avec données réelles | Semaine 15 |

---

## 14. Critères de qualité et de performance

### 14.1 Métriques de performance

| Métrique | Cible | Mesure |
|---|---|---|
| Temps de réponse API (p50) | < 200 ms | Endpoints de lecture standard |
| Temps de réponse API (p99) | < 1 000 ms | Opérations complexes (PDF, stats) |
| Génération convention PDF | < 10 secondes | Via tâche Celery async |
| Score Lighthouse Performance (Web) | > 85 / 100 | Page offres et dashboard |
| Score Lighthouse Accessibilité (Web) | > 90 / 100 | Toutes les pages principales |
| Temps de démarrage app mobile | < 3 secondes | Cold start, device mid-range |
| Disponibilité (uptime) | > 99.5% | Mesuré sur 30 jours glissants |
| Taux d'erreur API | < 0.5% | Hors erreurs client (4xx) |

### 14.2 Critères d'acceptation

- Tous les flux critiques fonctionnent de bout en bout : inscription → candidature → convention → rapport → évaluation
- Aucune donnée n'est accessible sans authentification valide
- Un étudiant ne peut accéder aux données d'un autre étudiant
- Les PDF de convention sont correctement générés et signés
- Les notifications sont reçues dans un délai de **2 minutes** maximum
- L'application mobile fonctionne sur iOS 16+ et Android 12+
- Le score de couverture des tests atteint les seuils définis
- Le déploiement en production est reproductible via la documentation

---

## 15. Glossaire

| Terme | Définition |
|---|---|
| Candidature | Demande soumise par un étudiant pour postuler à une offre de stage |
| Convention de stage | Document contractuel tripartite liant l'établissement, l'entreprise et l'étudiant |
| Chef de département | Enseignant responsable pédagogique d'un département — valide les conventions |
| DRF | Django REST Framework — bibliothèque de création d'API REST avec Django |
| Gratification | Compensation financière mensuelle versée au stagiaire (en MRU) |
| JWT | JSON Web Token — mécanisme d'authentification stateless par token signé |
| Celery | Système de files de tâches asynchrones pour Python |
| WeasyPrint | Bibliothèque Python de génération de PDF depuis HTML/CSS |
| Expo EAS | Expo Application Services — service de build cloud pour React Native |
| MMKV | Stockage clé-valeur ultra-rapide pour React Native (remplace AsyncStorage) |
| FlashList | Composant de liste virtualisée haute performance pour React Native |
| NativeWind | Implémentation de TailwindCSS pour React Native |
| S3 | Amazon Simple Storage Service — stockage objet pour les fichiers uploadés |
| GIN Index | Index PostgreSQL optimisé pour la recherche full-text |
| OTA | Over-The-Air update — mise à jour de l'app mobile sans re-soumission store |
| RGPD | Règlement Général sur la Protection des Données (réglementation européenne) |
| WCAG | Web Content Accessibility Guidelines — standards d'accessibilité web |

---

*Fin du document — StagePro Cahier des Charges v1.0 — Avril 2026*
