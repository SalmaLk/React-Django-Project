# État d'Avancement Technique — StageMS (StageFlow)
**Date d'audit :** 07 mai 2026  
**Auditeur :** Analyse automatisée (Claude Code)  
**Stack :** Django 6.0.4 · DRF 3.17 · React 19 · Vite 8 · MySQL · Celery · Redis · WeasyPrint

---

## 1. Tableau Récapitulatif des Fonctionnalités

### 1.1 Backend (Django REST Framework)

| Module | Fonctionnalité | Statut | Notes |
|---|---|---|---|
| **Authentification** | Inscription (Register) avec envoi email | ✅ Fait | `RegisterView`, email via `_send_verification_email` |
| | Vérification email (token UUID) | ✅ Fait | `VerifyEmailView` |
| | Connexion JWT (access + refresh) | ✅ Fait | `simplejwt` — access 15 min, refresh 7 jours |
| | Rotation des tokens (blacklist) | ✅ Fait | `ROTATE_REFRESH_TOKENS = True` |
| | Mot de passe oublié (email reset) | ✅ Fait | `PasswordResetRequestView` + `PasswordResetConfirmView` |
| | Changement de mot de passe (authentifié) | ✅ Fait | `auth/change-password/` |
| **Comptes & Profils** | Modèle User personnalisé (AbstractBaseUser) | ✅ Fait | Email comme identifiant, 4 rôles |
| | Profil Étudiant (CV, lettre, photo, département) | ✅ Fait | `EtudiantSerializer` PATCH partiel |
| | Profil Entreprise (logo, description, contact) | ✅ Fait | `EntrepriseSerializer` PATCH partiel |
| | Profil Chef de Département | ✅ Fait | Lié à `Departement`, créé par Admin |
| | CRUD Utilisateurs (Admin) | ✅ Fait | Toggle `is_active` + changement `role` |
| | CRUD Chefs de Département (Admin) | ✅ Fait | Création avec mot de passe temporaire |
| | Réinitialisation MDP par Admin | ✅ Fait | Envoi email au compte cible |
| **Offres de Stage** | CRUD complet (Entreprise) | ✅ Fait | `IsEntrepriseOwnerOrReadOnly` |
| | Visibilité par rôle (étudiant/entreprise/chef/admin) | ✅ Fait | `get_queryset()` contextuel |
| | Filtres (domaine, localisation, télétravail, durée) | ✅ Fait | `django-filter` |
| | Recherche full-text (titre, description) | ✅ Fait | `SearchFilter` |
| | Tri (date publication, gratification) | ✅ Fait | `OrderingFilter` |
| | Favoris (toggle par étudiant) | ✅ Fait | `@action favori` |
| | Offres recommandées | ⚠️ Partiel | Endpoint existe, retourne toutes les offres actives — **algorithme non implémenté** |
| | Modération Admin (archiver/réactiver) | ✅ Fait | `PATCH offres/{id}/statut/` |
| **Candidatures** | Dépôt de candidature (étudiant) | ✅ Fait | Vérifie unicité + offre active |
| | Workflow statut (En_attente → Acceptée/Refusée) | ✅ Fait | `@action statut` (Entreprise) |
| | Retrait de candidature (étudiant) | ✅ Fait | `destroy()` → statut `Retirée` |
| | Notifications automatiques (candidature/réponse) | ✅ Fait | Enterprise notifiée + étudiant notifié |
| | Création convention si Acceptée | ✅ Fait | `ConventionDeStage.objects.get_or_create` |
| | Génération PDF convention (Celery) | ✅ Fait | `generate_convention_pdf_task.delay()` |
| | Décrément `places_disponibles` | ✅ Fait | Ferme l'offre si places = 0 |
| **Conventions** | Modèle 3 états (En_attente / Validée / Refusée) | ✅ Fait | Workflow complet |
| | Validation par Chef de Département | ✅ Fait | Upload PDF + notification × 2 |
| | Refus avec motif obligatoire | ✅ Fait | Notification × 2 |
| | Signature étudiant (upload PDF) | ✅ Fait | `signer-etudiant/` |
| | Signature entreprise | ✅ Fait | `signer-entreprise/` |
| | Auto-rejet à 3 jours (Celery Beat) | ✅ Fait | `auto_reject_expired_conventions` toutes 6h |
| | Génération PDF WeasyPrint | ✅ Fait | Template HTML + `conventions/utils.py` |
| **Évaluations** | Création par Entreprise (4 critères 1-5) | ✅ Fait | Note globale auto-calculée /20 |
| | Contrainte unicité (entreprise + étudiant + offre) | ✅ Fait | `UniqueConstraint` |
| | Visibilité par rôle | ✅ Fait | Étudiant/Entreprise/Chef |
| | Notification étudiant + chef | ✅ Fait | 2 notifications à la création |
| | Auto-évaluation étudiant | ⚠️ Partiel | Tabs frontend prévus, backend non distinct |
| **Rapports** | Soumission (étudiant, stage actif/terminé) | ✅ Fait | Upload fichier PDF |
| | Contrainte unicité (étudiant + offre) | ✅ Fait | Un rapport par stage |
| | Notation par Chef (0-20 + commentaire) | ✅ Fait | `@action noter` |
| | Notification chef + étudiant | ✅ Fait | 2 notifications |
| **Absences** | Signalement par Entreprise | ✅ Fait | Stage actif requis |
| | Justification par Étudiant (document) | ✅ Fait | `@action justifier` |
| | Validation finale par Chef | ✅ Fait | `@action valider` |
| | Visibilité par rôle | ✅ Fait | Filtrage par département pour Chef |
| **Notifications** | Modèle event-driven (7+ types) | ✅ Fait | Liens profonds vers pages |
| | Lecture individuelle / bulk | ✅ Fait | `marquer_lue` + `tout_marquer_lue` |
| **Analytics** | Dashboard Chef de Département | ✅ Fait | Stats par niveau, taux de placement |
| | Dashboard Admin global | ✅ Fait | Bug corrigé (`Ouverte` → `Active`) |
| | Feed d'activité récente (Admin) | ✅ Fait | Agrège comptes + candidatures + offres |
| **Établissements** | Modèles Etablissement + Departement | ✅ Fait | Endpoints liste accessibles |
| **Tests** | Couverture de tests | ❌ Absent | Tous les `tests.py` sont vides |

---

### 1.2 Frontend (React 19 + Vite)

| Section | Page / Fonctionnalité | Statut | Notes |
|---|---|---|---|
| **Auth** | Landing Page | ✅ Fait | 36 KB — complète |
| | Connexion | ✅ Fait | JWT + Zustand persist |
| | Inscription (étudiant / entreprise) | ✅ Fait | Multipart form + Zod |
| | Vérification email | ✅ Fait | Token depuis URL |
| | Mot de passe oublié / reset | ✅ Fait | 2 pages |
| **Étudiant** | Dashboard personnalisé | ✅ Fait | Greeting contextuel |
| | Recherche d'offres (filtres + search) | ✅ Fait | Pagination corrigée |
| | Détail offre + Postuler | ✅ Fait | Erreurs DRF affichées correctement |
| | Suivi candidatures | ✅ Fait | |
| | Mon Stage (convention + rapport + timeline) | ✅ Fait | 314 lignes — complet |
| | Évaluations (4 tabs) | ✅ Fait | Delta badge, progression |
| | Favoris | ✅ Fait | |
| | Absences | ✅ Fait | Justification + upload |
| | Profil | ✅ Fait | Photo, CV, lettre de motivation |
| | Sécurité (changement MDP) | ✅ Fait | Zod + `auth/change-passworhd/` |
| | Aide & Support | ✅ Fait | |
| **Entreprise** | Profil entreprise | ✅ Fait | |
| | Gestion offres (CRUD + statut) | ✅ Fait | |
| | Créer / Modifier offre | ✅ Fait | |
| | Gestion candidatures (par offre) | ✅ Fait | |
| | Vue globale candidatures | ✅ Fait | |
| | Mes Stagiaires | ✅ Fait | |
| | Absences | ✅ Fait | Signalement |
| | Conventions | ✅ Fait | Signature entreprise |
| | Évaluations | ✅ Fait | |
| | Mot de passe | ✅ Fait | Route ajoutée (`/espace/entreprise/password`) |
| **Chef de Département** | Vue d'ensemble (Analytics) | ✅ Fait | |
| | Validation conventions | ✅ Fait | SLA badge, modal refus, upload PDF |
| | Annuaire stagiaires | ✅ Fait | |
| | Rapports (notation) | ✅ Fait | |
| | Absences | ✅ Fait | |
| | Guide administratif | ✅ Fait | |
| **Administrateur** | Vue d'ensemble (stats globales) | ✅ Fait | 4 KPIs + taux placement + départements |
| | Gestion utilisateurs | ✅ Fait | Toggle actif + reset MDP + **changement rôle** |
| | Gestion Chefs de Département | ✅ Fait | Créer / supprimer + départements |
| | Modération offres | ✅ Fait | Archiver / réactiver |
| | Audit évaluations | ✅ Fait | Modal détail + critères |
| | Journal d'activité | ✅ Fait | Feed temps réel, filtres, refresh 30s |
| **Infra Frontend** | Routing protégé par rôle | ✅ Fait | `DashboardLayout` + catch-all |
| | Intercepteur JWT auto-refresh | ✅ Fait | `api.js` — refresh token transparent |
| | Gestion erreurs API (ApiError) | ✅ Fait | `.response` préservé — corrigé |
| | Dark mode | ✅ Fait | `useLayoutStore` + CSS tokens |
| | Notifications temps réel (sidebar) | ✅ Fait | `NotificationBar` |

---

## 2. Diagnostic Technique : Celery / Redis

### 2.1 Configuration actuelle

```
Fichier : backend/stagepro_backend/celery.py
```

| Élément | Valeur | Statut |
|---|---|---|
| App Celery | `'stagepro_backend'` | ✅ Correct |
| `config_from_object` | `django.conf:settings` (namespace `CELERY`) | ✅ Correct |
| `autodiscover_tasks()` | Activé | ✅ Correct |
| Import dans `__init__.py` | `from .celery import app as celery_app` | ✅ Correct |
| `CELERY_BROKER_URL` | `redis://127.0.0.1:6379/0` (ou `$REDIS_URL`) | ✅ Configuré |
| `CELERY_RESULT_BACKEND` | `redis://127.0.0.1:6379/0` (ou `$REDIS_URL`) | ✅ Configuré |
| `CELERY_TASK_SERIALIZER` | `json` | ✅ Correct |
| **`CELERY_TASK_ALWAYS_EAGER`** | **`True`** | ⚠️ **MODE SYNCHRONE ACTIF** |
| `CELERY_BEAT_SCHEDULE` | `auto_reject_expired_conventions` toutes 6h | ✅ Configuré |

### 2.2 Tâches Celery déclarées

| Tâche | Fichier | Type | Déclencheur | Statut |
|---|---|---|---|---|
| `generate_convention_pdf_task` | `conventions/tasks.py` | `@shared_task` (retry 3×) | Lors d'acceptation candidature | ✅ Implémentée |
| `auto_reject_expired_conventions` | `conventions/tasks.py` | `@shared_task` | Celery Beat (crontab `hour='*/6'`) | ✅ Implémentée |

**Génération PDF :** `WeasyPrint` + template HTML (`conventions/templates/conventions/convention_template.html`) + `ContentFile` → sauvegarde sur `ConventionDeStage.fichier_convention`. **Fonctionnel sur le plan du code.**

### 2.3 Problèmes identifiés

#### 🔴 Critique — `CELERY_TASK_ALWAYS_EAGER = True`
```python
# settings.py ligne ~207
CELERY_TASK_ALWAYS_EAGER = True   # ← Celery est DÉSACTIVÉ
CELERY_TASK_EAGER_PROPAGATES = True
```
**Impact :** Toutes les tâches `.delay()` et `.apply_async()` s'exécutent **de façon synchrone dans le thread principal Django**. En d'autres termes :
- Aucun worker Celery n'est nécessaire en développement.
- `auto_reject_expired_conventions` n'est **jamais** déclenché automatiquement (Beat ne tourne pas).
- La génération PDF ralentit la réponse HTTP si WeasyPrint prend du temps.

**Correction pour la mise en production :**
```python
# settings.py (en production uniquement)
CELERY_TASK_ALWAYS_EAGER = False
```
Et démarrer les processus :
```bash
celery -A stagepro_backend worker --loglevel=info
celery -A stagepro_backend beat --loglevel=info
```

#### 🟡 Majeur — `celery` et `redis` non versionnés dans requirements.txt

```
# requirements.txt (fin de fichier)
celery       ← pas de version !
redis        ← pas de version !
```
**Impact :** `pip install -r requirements.txt` peut installer n'importe quelle version future (ex. Celery 6.x avec breaking changes).

**Correction :**
```
celery==5.4.0
redis==5.2.1
```

#### 🟡 Majeur — requirements.txt encodé en UTF-16 LE (Windows)
Le fichier est lisible mais non standard. `pip` peut échouer sur certains environnements Linux/CI.

**Correction :**
```bash
# Dans l'environnement virtuel
pip freeze > requirements.txt
```

#### 🟠 Mineur — Redis non vérifié à l'exécution
Il n'y a aucune vérification au démarrage de Django que Redis est actif. En cas d'absence du serveur Redis, la première tâche Celery lèvera une exception silencieuse (car `ALWAYS_EAGER = True` en dev).

---

## 3. Vérification Dashboard Admin

### 3.1 Bilan page par page

| Page Admin | Route | Composant | Backend | Statut global |
|---|---|---|---|---|
| Vue d'ensemble | `/espace/admin/analytics` | `Analytics.jsx` | `GET analytics/admin/` | ✅ **Complet** |
| Utilisateurs | `/espace/admin/utilisateurs` | `UserManagement.jsx` | `GET/PATCH admin/utilisateurs/` | ✅ **Complet** |
| Chefs de Dépt | `/espace/admin/chefs` | `ChefManagement.jsx` | `GET/POST/DELETE admin/chefs/` | ✅ **Complet** |
| Modération Offres | `/espace/admin/offres` | `OfferModeration.jsx` | `GET offres/` + `PATCH offres/{id}/statut/` | ✅ **Complet** |
| Audit Évaluations | `/espace/admin/evaluations` | `Evaluations.jsx` | `GET evaluations/` | ✅ **Complet** |
| Journal Activité | `/espace/admin/logs` | `Logs.jsx` | `GET analytics/admin/activity/` | ✅ **Complet** |

### 3.2 Fonctionnalités détaillées

**Statistiques globales (Analytics.jsx)**
- ✅ Nombre total étudiants, entreprises, offres actives, candidatures
- ✅ Stages en cours, terminés, taux de placement (donut SVG)
- ✅ Répartition par département (barres de progression)
- ✅ Score satisfaction moyen `/20`
- ✅ Placements récents (flux en temps réel)
- ✅ Bug `statut='Ouverte'` → `'Active'` **corrigé**

**Gestion des comptes (UserManagement.jsx)**
- ✅ Liste tous les utilisateurs (triés par date de création)
- ✅ Recherche par email + filtre par rôle
- ✅ Toggle ACTIF / BANNI (PATCH `is_active`)
- ✅ Réinitialisation mot de passe (envoi email)$
- ✅ **Changement de rôle** (modal + PATCH `role`) — ajouté lors de cette session
- ✅ Protection auto-modification (un admin ne peut pas changer son propre rôle)

**Gestion Chefs de Département (ChefManagement.jsx)**
- ✅ Création compte Chef (email + MDP temporaire + département)
- ✅ Suppression Chef (supprime compte User + profil ChefDepartement)
- ✅ Prévention doublon par département (`ChefCreateSerializer`)
- ✅ Compte créé pré-vérifié (`is_verified=True`)

**Journal d'activité (Logs.jsx)**
- ✅ Feed agrégé : inscriptions, candidatures, offres publiées
- ✅ Filtres par type (Comptes / Offres / Candidatures)
- ✅ Recherche dans le détail
- ✅ Rafraîchissement automatique toutes les 30 secondes
- ✅ Timeline visuelle avec codes couleur
- ✅ Indicateur "Live" en temps réel

---

## 4. Problèmes Connus et Corrections Appliquées cette Session

| Bug | Fichier | Correction appliquée |
|---|---|---|
| Offres actives toujours = 0 | `analytics/views.py:88` | `'Ouverte'` → `'Active'` |
| Détail offre redirige vers Dashboard | `Offers.jsx:383` | `/dashboard/offres/` → `/espace/offres/` |
| Modifier offre redirige vers Dashboard | `MesOffres.jsx:148,151` | `/dashboard/entreprise/` → `/espace/entreprise/` |
| Page MDP Entreprise introuvable | `App.jsx` | Route `/espace/entreprise/password` ajoutée |
| `ApiError` perd `err.response` | `api.js:99` | `apiErr.response = error.response` |
| Message d'erreur candidature générique | `api.js:94` | Extraction `non_field_errors[0]` ajoutée |

---

## 5. Prochaines Étapes Prioritaires

### 🔴 Priorité 1 — Production readiness

| # | Action | Fichier cible | Effort |
|---|---|---|---|
| 1 | Désactiver `CELERY_TASK_ALWAYS_EAGER` pour staging | `settings.py` | 5 min |
| 2 | Versionner `celery==5.4.0` et `redis==5.2.1` dans requirements | `requirements.txt` | 5 min |
| 3 | Régénérer `requirements.txt` en UTF-8 (`pip freeze > requirements.txt`) | `requirements.txt` | 5 min |
| 4 | Créer `.env.example` avec toutes les variables documentées | `.env.example` (nouveau) | 30 min |
| 5 | Restreindre CORS (`CORS_ALLOWED_ORIGINS` = domaine prod) | `settings.py` | 10 min |

### 🟡 Priorité 2 — Fonctionnalités manquantes

| # | Action | Composant | Effort estimé |
|---|---|---|---|
| 6 | Implémenter l'algorithme de recommandation d'offres (`recommandees`) | `offres/views.py` | 2-3h |
| 7 | Auto-évaluation étudiant (modèle distinct ou champ `auteur` sur EvaluationDeStage) | Backend + `Evaluations.jsx` | 3-4h |
| 8 | Export PDF statistiques Admin ("Exporter PDF" — bouton existant non branché) | `Analytics.jsx` + new task | 4-6h |
| 9 | Pagination frontend sur la liste utilisateurs Admin | `UserManagement.jsx` | 1-2h |

### 🟠 Priorité 3 — Qualité et robustesse

| # | Action | Effort estimé |
|---|---|---|
| 10 | Écrire tests unitaires (auth, candidature, convention workflow) | 1-2 jours |
| 11 | Rate limiting sur `/auth/login/` et `/auth/register/` (DRF throttling) | 1h |
| 12 | Vérifier rendu WeasyPrint du template `convention_template.html` en conditions réelles | 1-2h |
| 13 | Ajouter `select_related` / `prefetch_related` sur les querysets lourds (éviter N+1) | 2-3h |
| 14 | Configurer `MEDIA_ROOT` / `MEDIA_URL` et bucket S3 pour fichiers en production | 3-4h |

---

## 6. Architecture — Vue Synthétique

```
StageMS
├── Backend (Django 6.0.4)
│   ├── accounts          ✅ Auth + 4 profils (User/Étudiant/Entreprise/Chef)
│   ├── offres            ✅ CRUD + filtres + favoris (recommandées ⚠️)
│   ├── candidatures      ✅ Workflow complet + auto-création convention
│   ├── conventions       ✅ 3 états + signatures + PDF WeasyPrint + auto-rejet
│   ├── evaluations       ✅ 4 critères + unicité + notifications
│   ├── rapports          ✅ Soumission + notation + fichier
│   ├── absences          ✅ 3 acteurs (Entreprise/Étudiant/Chef)
│   ├── notifications     ✅ Event-driven + deep links
│   ├── analytics         ✅ Chef + Admin (bug corrigé)
│   └── établissements    ✅ Etablissement + Departement
│
├── Celery / Redis
│   ├── celery.py         ✅ Configuré correctement
│   ├── __init__.py       ✅ Export celery_app
│   ├── ALWAYS_EAGER      ⚠️ True (synchrone en dev — désactiver en prod)
│   ├── generate_pdf      ✅ WeasyPrint + retry 3×
│   └── auto_reject       ✅ Beat crontab 6h (inactif tant que EAGER=True)
│
└── Frontend (React 19)
    ├── Étudiant          ✅ 18 pages — workflow complet
    ├── Entreprise        ✅ 10 pages — workflow complet
    ├── Chef              ✅ 6 pages — supervision + validation
    └── Admin             ✅ 6 pages — contrôle total
```

---

*Généré automatiquement — StageMS Technical Audit · 07/05/2026*
