# TaskFlow 🚀

Application web fullstack de gestion de projets collaboratifs.

## Stack technique
- **Frontend**: HTML, CSS, JavaScript vanilla + Axios
- **Backend**: Node.js + Express.js
- **Base de données**: MongoDB (via Docker)
- **Auth**: JWT + bcryptjs
- **Conteneurisation**: Docker + Docker Compose

## Démarrage rapide

### Prérequis
- Docker & Docker Compose installés

### Installation

1. Cloner le dépôt :
```bash
git clone <url-du-repo>
cd taskflow
```

2. Créer le fichier `.env` dans `backend/` :
```bash
cp backend/.env.example backend/.env
# Éditer backend/.env avec vos valeurs
```

3. Lancer l'application :
```bash
docker-compose up --build
```

4. Accéder à l'application : http://localhost:3000

## Fonctionnalités

| # | Fonctionnalité | Branche |
|---|----------------|---------|
| 1 | Authentification (JWT + bcrypt) | `feature/authentification` |
| 2 | Gestion des projets (CRUD + pagination) | `feature/projets` |
| 3 | Gestion des tâches (CRUD + statuts) | `feature/taches` |
| 4 | Assignation des tâches aux membres | `feature/assignation` |
| 5 | Tableau de bord (agrégation MongoDB) | `feature/dashboard` |
| 6 | Filtrage, recherche et pagination | `feature/filtrage` |
| 7 | Sauvegarde automatique des brouillons | `feature/brouillons` |
| 8 | Gestion des membres du projet | `feature/membres` |
| 9 | Historique des activités | `feature/activites` |
| 10 | Notifications + polling | `feature/notifications` |

## Structure du projet

```
taskflow/
├── docker-compose.yml
├── docker/
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── server.js
│   ├── .env.example
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Activity.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   ├── dashboard.js
│   │   └── notifications.js
│   └── middleware/
│       └── auth.js
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js
        ├── app.js
        ├── auth.js
        ├── dashboard.js
        ├── projects.js
        ├── tasks.js
        └── notifications.js
```

## Workflow Git

- `main` : code stable validé
- `develop` : branche d'intégration
- `feature/*` : une branche par fonctionnalité
- Les merges se font via Pull Request avec revue par au moins 1 membre

## Convention de commits

```
feat: add user schema with bcrypt password hashing
fix: correct JWT expiration handling
docs: update README with setup instructions
refactor: extract task filtering logic
```

## Répartition des tâches

| Membre | Fonctionnalités |
|--------|----------------|
| (à compléter par l'équipe) | |

## Date de rendu : 20 mai 2026
