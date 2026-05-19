# StageFlow — État du Projet (16 mai 2026)

## Stack
| Couche | Technologie |
|--------|-------------|
| Backend | Django 6.0 + DRF + SimpleJWT + django-filters |
| Base de données | MySQL / MariaDB |
| Frontend | React + Vite + TanStack Query + Zustand |
| Auth | JWT (access/refresh) + vérification email par token |

---

## Backend — 10 Apps Django

| App | Modèles clés | État |
|-----|-------------|------|
| `accounts` | User, Etudiant, Entreprise, ChefDepartement | ✅ Complet |
| `etablissements` | Etablissement, Departement | ✅ Complet |
| `offres` | OffreDeStage (Active/Fermée/Archivée), Favori | ✅ Complet |
| `candidatures` | Candidature (7 statuts¹) | ✅ Complet |
| `conventions` | ConventionDeStage (signature étudiant + entreprise + chef) | ✅ Complet |
| `rapports` | RapportDeStage (fichier PDF + résumé) | ✅ Complet — `note`/`commentaire` présents mais plus utilisés² |
| `evaluations` | EvaluationDeStage, AutoEvaluation (4 critères /5, note_globale auto) | ✅ Complet |
| `absences` | Absence (signalée → justifiée → validée) | ✅ Complet |
| `notifications` | Notification (titre, message, lien, est_lue) | ✅ Modèle OK |
| `analytics` | — | ⚠️ App existante, contenu à vérifier |

> ¹ Statuts candidature : `En_attente → Acceptée → Convention_en_cours → Stage_actif → Terminé / Refusée / Retirée`  
> ² `RapportDeStage.note` et `.commentaire` sont des champs legacy — le formulaire de notation a été retiré de l'interface chef. Envisager une migration pour les retirer du modèle.

---

## Frontend — 38 Pages React

### Étudiant
| Page | Fonctionnalité | État |
|------|---------------|------|
| Dashboard | Vue d'ensemble | ✅ |
| Offers / OfferDetail | Browse + détail offres | ✅ |
| Candidatures | Suivi candidatures | ✅ |
| MyInternship | Parcours stage (timeline 5 étapes) → lié éval entreprise | ✅ |
| Evaluations | Éval entreprise + auto-évaluation | ✅ |
| Absences | Consulter + justifier absences | ✅ |
| Favoris | Offres sauvegardées | ✅ |
| Profile | Profil étudiant + CV | ✅ |

### Entreprise
| Page | Fonctionnalité | État |
|------|---------------|------|
| ProfileEntreprise | Profil entreprise | ✅ |
| MesOffres / CreerOffre / EditOffre | CRUD offres | ✅ |
| CandidaturesOffre / GestionCandidatures | Gestion candidats | ✅ |
| EntrepriseConventions | Signer conventions | ✅ |
| EntrepriseEvaluations | Évaluer stagiaires | ✅ |
| MesStagiaires | Liste stagiaires actifs | ✅ |
| EntrepriseAbsences | Signaler absences | ✅ |

### Chef de Département
| Page | Fonctionnalité | État |
|------|---------------|------|
| ConventionsValidation | Valider conventions | ✅ |
| Rapports | Consulter rapports + voir éval entreprise (lecture seule) | ✅ |
| Analytics | Statistiques département | ✅ |
| AbsencesChef | Valider absences | ✅ |
| StagiairesChef | Suivre stagiaires | ✅ |
| GuideAdmin | Guide utilisateur | ✅ |

### Admin
| Page | Fonctionnalité | État |
|------|---------------|------|
| UserManagement | CRUD utilisateurs | ✅ |
| ChefManagement | Gérer chefs département | ✅ |
| OfferModeration | Modérer offres | ✅ |
| AdminAnalytics | Stats globales | ✅ |
| AdminEvaluations | Voir toutes évaluations | ✅ |
| Logs | Journaux système | ✅ |

---

## Flux Principal (cycle de vie d'un stage)

```
Offre publiée → Candidature déposée → Acceptée
    → Convention générée → Signée (étudiant + entreprise) → Validée (chef)
    → Stage actif → Rapport déposé → Évaluation entreprise soumise
    → Évaluation Finale ✅ (visible sur MyInternship + Rapports chef)
```

---

## Ce qui reste / Points d'attention

| # | Sujet | Priorité |
|---|-------|---------|
| 1 | Retirer `note` / `commentaire` de `RapportDeStage` (migration DB) | Moyenne |
| 2 | Vérifier et compléter l'app `analytics` (modèles + vues) | Moyenne |
| 3 | Vérifier que les notifications sont bien envoyées aux bons moments | Haute |
| 4 | Tests E2E du flux complet (candidature → évaluation finale) | Haute |
| 5 | Préparer settings production (DEBUG=False, ALLOWED_HOSTS, CORS) | Haute |
| 6 | Vérifier Celery/Redis (présent dans settings, usage à confirmer) | Basse |
