# Rapport d'État d'Avancement — StageFlow (StageMS)

**Date :** 15 mai 2026
**Projet :** Plateforme de gestion des stages universitaires
**Stack :** Django 6.0.4 · DRF 3.17 · React 19 · Vite · MySQL · Celery · Redis · WeasyPrint

---

## 1. Résumé Exécutif

StageFlow est une plateforme complète de gestion des stages couvrant l'ensemble du cycle de vie : publication d'offre → candidature → convention → suivi → évaluation. Le projet est à un stade de **maturité avancée** avec tous les workflows métiers opérationnels pour les quatre rôles utilisateurs. La priorité est désormais la préparation au déploiement en production.

| Couche | Avancement | Statut |
|:---|:---:|:---|
| **Backend — API Django** | ~90 % | Logique métier complète, algorithme de recommandation implémenté |
| **Frontend — React** | ~95 % | Tous les workflows fonctionnels, 40+ pages |
| **Infrastructure / Prod** | ~20 % | Local uniquement — S3, CI/CD et monitoring absents |
| **Tests automatisés** | 0 % | Tous les `tests.py` sont vides |
| **Application Mobile** | 0 % | Non initiée |

---

## 2. État des Fonctionnalités

### 2.1 Backend (Django REST Framework)

#### Authentification & Comptes
| Fonctionnalité | Statut |
|:---|:---:|
| Inscription avec vérification email (token UUID) | ✅ |
| Connexion JWT (access 15 min / refresh 7 j) + rotation + blacklist | ✅ |
| Mot de passe oublié / reset / changement (authentifié) | ✅ |
| Modèle User personnalisé (4 rôles : Étudiant, Entreprise, Chef, Admin) | ✅ |
| CRUD profils — Étudiant (CV, photo, département), Entreprise, Chef | ✅ |
| CRUD comptes + réinitialisation MDP (Admin) | ✅ |

#### Offres de Stage
| Fonctionnalité | Statut |
|:---|:---:|
| CRUD complet (Entreprise) avec visibilité par rôle | ✅ |
| Filtres multi-critères (domaine, localisation, télétravail, durée, département) | ✅ |
| Recherche full-text (titre, description) + tri (date, gratification) | ✅ |
| Favoris (toggle par étudiant) | ✅ |
| Lien FK Offre → Département (`0003_offre_departement`) | ✅ Nouveau |
| **Algorithme de recommandation** (score 0–100 : domaine 40pts + niveau 30pts + historique 20pts + mots-clés 10pts) | ✅ Nouveau |
| Modération Admin (archiver / réactiver) | ✅ |

#### Cycle de Vie du Stage
| Fonctionnalité | Statut |
|:---|:---:|
| Candidatures : dépôt, workflow statut, retrait | ✅ |
| Création automatique de convention à l'acceptation | ✅ |
| Conventions : 3 états, signatures étudiant/entreprise, auto-rejet à 3 j (Celery Beat) | ✅ |
| Génération PDF convention (WeasyPrint + Celery retry 3×) | ✅ |
| Rapports : soumission étudiant + notation chef (0–20 + commentaire) | ✅ |
| Évaluations entreprise : 4 critères, note /20 auto-calculée, unicité | ✅ |
| Absences : signalement entreprise → justification étudiant → validation chef | ✅ |

#### Transversal
| Fonctionnalité | Statut |
|:---|:---:|
| Notifications event-driven (7+ types) avec liens profonds | ✅ |
| Analytics Chef de Département (stats par niveau, taux de placement) | ✅ |
| Analytics Admin global (4 KPIs, donut placement, feed activité 30s) | ✅ |
| Auto-évaluation étudiant | ⚠️ Partiel — tabs frontend prévus, backend non distinct |

---

### 2.2 Frontend (React 19 + Vite)

#### Espace Étudiant — 18 pages
- Recherche d'offres avec filtres, pagination, détail + postulation
- Suivi candidatures, Mon Stage (convention + rapport + timeline)
- Évaluations (4 tabs + progression), Favoris, Absences (justification + upload)
- Profil complet (photo, CV, lettre), Sécurité (changement MDP), Aide & Support

#### Espace Entreprise — 10 pages
- CRUD offres, gestion candidatures (par offre + vue globale), Mes Stagiaires
- Absences (signalement), Conventions (signature), Évaluations
- Profil entreprise, Mot de passe

#### Chef de Département — 6 pages
- Analytics, Validation conventions (SLA badge, modal refus, upload PDF)
- Annuaire stagiaires, Rapports (notation), Absences, Guide administratif

#### Administrateur — 6 pages
- Stats globales (4 KPIs + donut placement + répartition par département)
- Gestion utilisateurs (toggle actif, reset MDP, **changement de rôle**)
- Gestion Chefs de Département, Modération offres, Audit évaluations
- Journal d'activité (feed temps réel, filtres, refresh 30s)

#### Infrastructure Frontend
- Routing protégé par rôle (`DashboardLayout`)
- Intercepteur JWT auto-refresh transparent
- Gestion d'erreurs API (`ApiError` préservant `.response`)
- Dark mode (`useLayoutStore` + CSS tokens)

---

## 3. Bugs Corrigés (Sessions Récentes)

| Bug | Fichier | Correction |
|:---|:---|:---|
| Offres actives toujours = 0 sur le dashboard Admin | `analytics/views.py` | `'Ouverte'` → `'Active'` |
| Détail offre redirige vers Dashboard | `Offers.jsx` | Correction de la route `/espace/offres/` |
| Modifier offre redirige vers Dashboard | `MesOffres.jsx` | Correction de la route `/espace/entreprise/` |
| Page MDP Entreprise introuvable (404) | `App.jsx` | Route `/espace/entreprise/password` ajoutée |
| `ApiError` perd `err.response` | `api.js` | `apiErr.response = error.response` |
| Erreur candidature message générique | `api.js` | Extraction `non_field_errors[0]` |

---

## 4. Points de Vigilance Techniques

### Critique
> **`CELERY_TASK_ALWAYS_EAGER = True`** dans `settings.py` (ligne ~207)

Toutes les tâches `.delay()` s'exécutent **de façon synchrone dans le thread Django**. Conséquences :
- Aucun worker Celery n'est requis en développement
- `auto_reject_expired_conventions` n'est **jamais** déclenché automatiquement
- La génération PDF (WeasyPrint) **ralentit la réponse HTTP**

**Correction pour la production :**
```python
# settings.py
CELERY_TASK_ALWAYS_EAGER = False
```
```bash
celery -A stagepro_backend worker --loglevel=info
celery -A stagepro_backend beat   --loglevel=info
```

### Majeur
- `celery` et `redis` sans version fixée dans `requirements.txt` → risque de breaking changes
- `requirements.txt` encodé en UTF-16 LE (Windows) — peut échouer sur Linux/CI

**Correction :**
```
celery==5.4.0
redis==5.2.1
```
```bash
pip freeze > requirements.txt   # régénère en UTF-8
```

---

## 5. Étapes Suivantes

### Priorité 1 — Production Ready (Urgent)

| # | Action | Effort |
|:---|:---|:---:|
| 1 | Désactiver `CELERY_TASK_ALWAYS_EAGER` pour staging | 5 min |
| 2 | Fixer les versions `celery==5.4.0` et `redis==5.2.1` | 5 min |
| 3 | Régénérer `requirements.txt` en UTF-8 | 5 min |
| 4 | Créer `.env.example` avec toutes les variables documentées | 30 min |
| 5 | Restreindre `CORS_ALLOWED_ORIGINS` au domaine de production | 10 min |
| 6 | Configurer le stockage cloud (AWS S3 / Cloudflare R2) pour CV, rapports, PDF | 3–4 h |

### Priorité 2 — Fonctionnalités de Finition

| # | Action | Effort |
|:---|:---|:---:|
| 7 | Auto-évaluation étudiant — créer un modèle distinct ou champ `auteur` | 3–4 h |
| 8 | Export PDF statistiques Admin (bouton présent, non branché) | 4–6 h |
| 9 | Pagination frontend sur la liste utilisateurs Admin | 1–2 h |

### Priorité 3 — Qualité et Robustesse

| # | Action | Effort |
|:---|:---|:---:|
| 10 | Écrire les tests unitaires et d'intégration (objectif CDC : >80 %) | 1–2 j |
| 11 | Rate limiting sur `/auth/login/` et `/auth/register/` (DRF throttling) | 1 h |
| 12 | Optimisations SQL (`select_related` / `prefetch_related`) pour éviter les N+1 | 2–3 h |
| 13 | Intégration Sentry + logging structuré | 2–3 h |
| 14 | Pipeline CI/CD — GitHub Actions (tests + lint + déploiement) | 4–6 h |

### Hors Scope Immédiat

| Fonctionnalité | Raison |
|:---|:---|
| Application mobile React Native / Expo | Non initiée — effort estimé 3–4 semaines |
| Push notifications (FCM/APNs) | Dépend de l'app mobile |
| Templates emails HTML enrichis | Fonctionnel avec emails plain-text actuels |

---

## 6. Architecture — Vue Synthétique

```
StageFlow
├── Backend (Django 6.0.4)
│   ├── accounts          ✅ Auth + 4 profils
│   ├── offres            ✅ CRUD + filtres + favoris + recommandation (✅ Nouveau)
│   ├── candidatures      ✅ Workflow complet + auto-création convention
│   ├── conventions       ✅ 3 états + signatures + PDF WeasyPrint + auto-rejet
│   ├── evaluations       ✅ 4 critères + unicité + notifications
│   ├── rapports          ✅ Soumission + notation + fichier
│   ├── absences          ✅ 3 acteurs (Entreprise / Étudiant / Chef)
│   ├── notifications     ✅ Event-driven + deep links
│   ├── analytics         ✅ Chef + Admin
│   └── établissements    ✅ Etablissement + Departement
│
├── Celery / Redis
│   ├── generate_pdf      ✅ WeasyPrint + retry 3×
│   ├── auto_reject       ✅ Beat crontab 6h
│   └── ALWAYS_EAGER      ⚠️ True en dev — désactiver en production
│
└── Frontend (React 19)
    ├── Étudiant          ✅ 18 pages
    ├── Entreprise        ✅ 10 pages
    ├── Chef              ✅ 6 pages
    └── Admin             ✅ 6 pages
```

---

## 7. Roadmap Synthétique

| Phase | Objectif | Statut |
|:---|:---|:---:|
| **Phase 1** — Fondations | Auth, Offres, Candidatures, Profils | ✅ Terminé |
| **Phase 2** — Workflows avancés | Conventions, Évaluations, Admin, Recommandation | ✅ Terminé |
| **Phase 3** — Polissage UI | Auto-évaluation, Exports PDF, Pagination | ⏳ En cours |
| **Phase 4** — Production | Tests, Sécurité, Cloud Storage, CI/CD | 📅 À venir |
| **Phase 5** — Mobile | React Native / Expo + Push Notifications | 🔮 Planifié |

---

*Document généré le 15 mai 2026 — StageFlow / StagePro*
