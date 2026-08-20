# 🌿 AGRI-INTEL IA — Frontend React

> Plateforme intelligente d'aide à la décision agricole pour les producteurs d'oignon du Sénégal  
> Mémoire de Master — Ingénierie Logicielle 2025 — Ngor SENE

---

## 🏗️ Architecture Microservices

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND REACT :3000                         │
│                   (ce projet — CRA + React 18)                   │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP / JWT
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY :4000                             │
│           (Point d'entrée unique — Express.js)                   │
│     Routing · Rate limiting · Auth middleware · Logging          │
└──┬──────────┬──────────┬───────────┬───────────┬───────────────┘
   │          │          │           │           │
   ▼          ▼          ▼           ▼           ▼
:4001      :4002      :4003       :4004       :4005
AUTH       CLIMAT     AI/ML      MARKET      ALERT
SERVICE    SERVICE    SERVICE    SERVICE     SERVICE
  │          │          │           │           │
  │      OpenWeather  scikit-     Sources     CRON
  │          API      learn ML    marché      Jobs
  │
  └── PostgreSQL (users, parcelles, cycles)
      Redis     (sessions, cache JWT)
```

---

## 📁 Structure du projet

```
agri-intel-ia/
├── frontend/                     # Ce projet React
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx               # Router principal + guards
│   │   ├── index.js              # Point d'entrée React
│   │   ├── styles/
│   │   │   └── globals.css       # Variables CSS + reset
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx   # État auth + JWT
│   │   ├── store/
│   │   │   └── useStore.js       # Zustand store global
│   │   ├── hooks/
│   │   │   └── useData.js        # React Query hooks
│   │   ├── services/
│   │   │   ├── api.js            # Axios + intercepteurs
│   │   │   └── index.js          # Tous les appels API microservices
│   │   └── components/
│   │       ├── ui/               # Composants réutilisables
│   │       │   └── index.jsx     # Button, Card, Badge, Input...
│   │       ├── layout/
│   │       │   └── AppLayout.jsx # Sidebar + Topbar
│   │       ├── auth/
│   │       │   ├── LoginPage.jsx       # Connexion producteur
│   │       │   ├── AdminLoginPage.jsx  # Connexion admin + OTP
│   │       │   └── RegisterPage.jsx    # Inscription
│   │       ├── dashboard/
│   │       │   └── DashboardPage.jsx   # Tableau de bord producteur
│   │       ├── climat/
│   │       │   └── ClimatPage.jsx      # Climat & Irrigation (sans pluie)
│   │       └── pages/
│   │           ├── ProducteurPages.jsx # Reco, Alertes, Marché, Parcelles...
│   │           └── AdminPages.jsx      # Dashboard, Users, Règles, Rapports
│   ├── .env.example
│   └── package.json
│
└── docs/
    └── ARCHITECTURE.md
```

---

## 🚀 Installation & Démarrage

### Prérequis
- Node.js >= 18.x
- npm >= 9.x

### 1. Cloner et installer

```bash
cd frontend
npm install
```

### 2. Configuration environnement

```bash
cp .env.example .env
# Éditer .env avec vos valeurs
```

```env
REACT_APP_API_GATEWAY=http://localhost:4000
REACT_APP_WEATHER_API_KEY=your_openweathermap_key
```

### 3. Démarrer en développement

```bash
npm start
# Ouvre http://localhost:3000
```

### 4. Build production

```bash
npm run build
# Génère le dossier build/
```

---

## 🔑 Comptes de test (développement)

| Rôle | Email | Mot de passe | OTP |
|------|-------|-------------|-----|
| Producteur | `mamadou@test.sn` | `password123` | — |
| Admin | `admin@agri-intel.sn` | `admin123!` | `123456` |

---

## 📡 Services & Endpoints

### Auth Service (:4001)
```
POST /auth/login          → Connexion producteur (JWT)
POST /auth/admin/login    → Connexion admin (JWT + OTP)
POST /auth/register       → Inscription
GET  /auth/me             → Profil utilisateur connecté
POST /auth/logout         → Déconnexion
```

### Climat Service (:4002)
```
GET  /climat/current?zone=Thiès        → T°, vent, ETP, hygro air
GET  /climat/forecast?zone=Thiès&days=7 → Prévisions 7 jours
GET  /climat/etp?zone=Thiès            → Évapotranspiration actuelle
GET  /climat/hygro-sol/:parcelleId     → Hygrométrie du sol
GET  /climat/stress-hydrique/:pid      → Niveau de stress hydrique
GET  /climat/plan-irrigation/:pid      → Plan irrigation 7 jours
GET  /climat/historique/etp            → Historique ETP 30 jours
GET  /climat/historique/hygro-sol/:pid → Historique hygro sol
```

> ⚠️ **PAS de pluviométrie** — La culture de l'oignon au Sénégal se fait en **saison sèche**  
> (novembre à mai). Les indicateurs utilisés sont :  
> `température`, `évapotranspiration`, `hygrométrie du sol`, `vent`

### AI/ML Service (:4003)
```
GET  /ai/recommandations/:userId        → Recommandations IA
POST /ai/recommandations/:id/apply      → Marquer comme appliquée
GET  /ai/prevision/rendement/:pid       → Modèle régression (Random Forest)
GET  /ai/prevision/semis-optimal/:pid   → Modèle classification (Gradient Boosting)
GET  /ai/clustering/profil-zone?zone=   → Modèle clustering (K-Means)
GET  /ai/irrigation/besoin/:pid         → ETc = ETP × Kc (Kc oignon = 0.85)

GET  /parcelles                         → Liste des parcelles
POST /parcelles                         → Créer une parcelle
PUT  /parcelles/:id                     → Modifier
GET  /parcelles/:id/bilan-eau           → Bilan hydrique (mm consommés/total)
GET  /parcelles/:id/cycle               → Stade phénologique actuel
```

### Market Service (:4004)
```
GET  /marche/prix?culture=oignon        → Prix actuels par marché
GET  /marche/historique?mois=6          → Historique 6 mois
GET  /marche/listes                     → Liste des marchés
GET  /marche/recomm-vente/:pid          → Recommandation période vente IA
GET  /marche/strategie/:pid             → Stratégie d'écoulement optimale
```

### Alert Service (:4005)
```
GET  /alertes                           → Toutes les alertes
GET  /alertes/actives                   → Alertes non traitées
PATCH /alertes/:id/acquitter            → Marquer comme traitée
GET  /alertes/historique                → Historique

Seuils d'alerte configurés :
  - hygro_sol < 45%        → Alerte stress hydrique (MOYENNE)
  - temp_max > 38°C        → Alerte canicule (HAUTE)
  - etp > 7mm/j            → Alerte ETP élevée (MOYENNE)
  - vent > 35km/h          → Alerte vent fort (NORMALE)
```

### Admin Service (:4001)
```
GET    /admin/dashboard                 → Stats globales
GET    /admin/users                     → Liste utilisateurs (paginated)
POST   /admin/users                     → Créer utilisateur
PUT    /admin/users/:id                 → Modifier
DELETE /admin/users/:id                 → Supprimer
GET    /admin/regles                    → Règles IF-THEN
POST   /admin/regles                    → Créer règle
PATCH  /admin/regles/:id/toggle         → Activer/désactiver
GET    /admin/stats                     → Performance modèles ML
GET    /admin/rapports                  → Liste rapports
GET    /admin/sante                     → Santé système
```

---

## 🤖 Modèles IA

| Modèle | Type | Variables | Métrique |
|--------|------|-----------|---------|
| Prévision rendement | Régression (Random Forest) | T°, ETP, Hygro. sol, Dose irrigation, Stade | MAE < 0.5 t/ha |
| Semis optimal | Classification (Gradient Boosting) | T° moy., ETP, Vent, Calendrier DAPSA | F1-score : 0.87 |
| Profil de zone | Clustering (K-Means k=5) | T°, ETP, Sol, Rendement historique | Silhouette : 0.72 |

**Formule irrigation** : `ETc = ETP × Kc` avec `Kc(oignon) = 0.85`

---

## 🎨 Design System

| Variable | Valeur | Usage |
|----------|--------|-------|
| `--forest` | `#1B3A1F` | Couleur principale |
| `--gold` | `#C8A435` | Accents, highlights |
| `--terra` | `#B85A2A` | Admin, alertes haute |
| `--irrig` | `#0D7A6E` | Irrigation (remplace pluie) |
| `--evapo` | `#E8961A` | Évapotranspiration |
| `--hygro` | `#5C8A3E` | Hygrométrie sol |
| `--stress` | `#B85A2A` | Stress hydrique |

---

## 🧩 Bibliothèques utilisées

| Bibliothèque | Version | Usage |
|-------------|---------|-------|
| React | 18.2 | Framework UI |
| React Router | 6.22 | Navigation SPA |
| @tanstack/react-query | 5.17 | Cache + fetching données |
| Axios | 1.6 | Appels API microservices |
| Recharts | 2.12 | Graphiques (ETP, prix, rendement) |
| Framer Motion | 11 | Animations pages |
| React Hook Form | 7.51 | Formulaires |
| Zustand | 4.5 | State management global |
| React Hot Toast | 2.4 | Notifications |
| jwt-decode | 4.0 | Décodage tokens JWT |
| date-fns | 3.3 | Formatage dates en français |

---

## 👤 Rôles et accès

| Rôle | Accès | Routes |
|------|-------|--------|
| **Producteur** | Dashboard, Climat, Recommandations, Alertes, Parcelles, Prévision IA, Marché, Profil | `/dashboard`, `/climat`, ... |
| **Conseiller** | Mêmes droits que producteur + vue multi-parcelles | Idem |
| **Superviseur** | Vue régionale | Routes à définir |
| **Admin** | Gestion complète plateforme | `/admin`, `/admin/*` |

---

## 📝 Auteur

**Ngor SENE**  
Master Ingénierie Logicielle — 2025  
Université du Numérique de Cheikh Hamidou Kane (UNC)  
ngor.sene1@unchk.edu.sn
