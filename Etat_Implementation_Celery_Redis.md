# Rapport d'Implémentation : Celery & Redis

Ce document résume l'état actuel de l'intégration de **Celery** et **Redis** dans le projet StageMS (StageFlow).

## 1. État de l'Infrastructure
- **Redis** : Utilisé comme Broker de messages et Backend de résultats.
- **Celery** : Entièrement configuré et intégré au cycle de vie de Django.

| Composant | Statut | Détails |
| :--- | :--- | :--- |
| **Broker URL** | ✅ Configuré | `redis://127.0.0.1:6379/0` (via `.env` ou défaut) |
| **Result Backend** | ✅ Configuré | `redis://127.0.0.1:6379/0` |
| **Auto-discovery** | ✅ Actif | Détecte automatiquement les tâches dans `tasks.py` de chaque app. |
| **Sérialisation** | ✅ JSON | Configuration standard sécurisée. |

## 2. Tâches Implémentées
Les tâches suivantes sont actuellement actives dans le système (voir `backend/conventions/tasks.py`) :

### 2.1 Génération de PDF (`generate_convention_pdf_task`)
- **Type** : Asynchrone (déclenché par événement).
- **Fonction** : Génère le fichier PDF de la convention de stage en utilisant WeasyPrint.
- **Robustesse** : Incorpore un mécanisme de **retry** (3 tentatives) avec un délai de 30 secondes en cas d'échec (ex: problème de template ou de ressources).

### 2.2 Auto-rejet des Conventions (`auto_reject_expired_conventions`)
- **Type** : Tâche périodique (Cron).
- **Fréquence** : Toutes les **6 heures**.
- **Logique métier** : Rejette automatiquement toute convention en attente depuis plus de **3 jours**.
- **Notifications** : Envoie des notifications système automatiques à l'étudiant et à l'entreprise lors du rejet.

## 3. Configuration du Développement vs Production

### Mode Développement (Actuel)
Dans le fichier `settings.py`, la variable `CELERY_TASK_ALWAYS_EAGER` est utilisée :
- **Status** : Souvent réglée sur `True` dans le `.env` local.
- **Effet** : Les tâches s'exécutent de manière synchrone (bloquante) pour faciliter le debug sans avoir besoin de lancer un worker séparé.

### Mode Production
Pour activer le traitement asynchrone réel, il faut :
1. Régler `CELERY_ALWAYS_EAGER=False` dans le fichier `.env`.
2. Lancer le worker : `celery -A stagepro_backend worker --loglevel=info`
3. Lancer le scheduler : `celery -A stagepro_backend beat --loglevel=info`

## 4. Dépendances Python
Les bibliothèques nécessaires sont présentes dans le `requirements.txt` :
- `celery`
- `redis`
- `django-celery-beat` (pour la gestion avancée des tâches périodiques via DB, optionnel ici car on utilise `CELERY_BEAT_SCHEDULE` dans settings).

---
*Document généré le 07 mai 2026 pour faire suite à l'audit technique.*
