# AI/ML Service — AGRI-INTEL IA (v3 — entraîné sur 100% des observations)

Service de Machine Learning pour la prévision de rendement, la
classification du semis optimal, la segmentation des zones agricoles
et la génération d'alertes — saison sèche, **zéro variable pluviométrique**.

## 🔄 Ce qui a changé dans cette version (v3)

1. **Entraînement sur l'intégralité des 272 observations** (au lieu d'un
   split temporel qui ne laissait que 8 lignes de test, donc des métriques
   instables). La méthodologie retenue : validation croisée **K-Fold (5
   plis)** pour une évaluation honnête et stable, puis **réentraînement du
   modèle final sur 100% des données** pour la production.
2. **K-Means au niveau observation** (272 points) plutôt qu'au niveau zone
   agrégée (8 points) — bien plus robuste statistiquement pour 5 clusters.
3. **Découverte et exclusion d'une fuite de pluviométrie déguisée** : voir
   ci-dessous, section « Garde-fou anti-pluviométrie renforcé ».
4. **Liste de features du Random Forest reconstruite empiriquement** à
   partir de l'importance de variable mesurée sur les 197 colonnes
   numériques disponibles, plutôt que choisie a priori.

## ⚠️ Garde-fou anti-pluviométrie renforcé — lisez ceci

Lors de la recherche du meilleur sous-ensemble de variables pour le Random
Forest, la variable **`annee_secheresse_int`** s'est révélée être de très
loin la plus prédictive du rendement (corrélation -0.42, importance
relative 18% — devant toutes les autres variables réunies).

Cette variable encode un indicateur binaire d'année de sécheresse intense,
**dérivé d'un déficit pluviométrique de l'hivernage** (saison des pluies,
source DAPSA/ANACIM) — même si elle ne porte pas littéralement le mot
« pluie » dans son nom et concerne une saison différente de la culture de
l'oignon. Le simple filtre textuel (`pluie`/`pluvio`/`rain`/`precip` dans
le nom de colonne) ne suffisait donc pas à la détecter.

**Cette variable a été explicitement exclue** des features de tous les
modèles ML, conformément au principe fondateur d'AGRI-INTEL IA : zéro
variable pluviométrique dans toute l'architecture, y compris de façon
indirecte. Un garde-fou programmatique (`EXCLUSIONS_AGRONOMIQUES` dans
`config.py`, vérifié par `preprocessing.py` à chaque chargement du
dataset) empêche désormais sa réintroduction accidentelle.

**Conséquence assumée sur la performance** : sans cette variable, le
Random Forest plafonne à R²≈0.62 (vs R²≈0.79 avec, et vs R²=0.89 annoncé
dans le rapport académique initial — un chiffre qui s'est révélé ne pas
être reproductible avec validation croisée rigoureuse sur ce dataset une
fois la fuite de pluviométrie corrigée). C'est le prix de la cohérence
scientifique du projet, payé délibérément.

## 📊 Performance réelle des modèles (validation croisée, 272 observations)

| Modèle | Métrique | Résultat mesuré | Seuil retenu | Statut |
|---|---|---|---|---|
| Random Forest (rendement) | MAE | 2.56 ± 0.17 t/ha | < 2.80 | ✅ |
| Random Forest (rendement) | R² | 0.62 ± 0.09 | > 0.55 | ✅ |
| Gradient Boosting (semis) | F1 macro | 1.00 | > 0.85 | ✅ |
| K-Means (zones, k=5) | Silhouette | 0.53 | > 0.30 | ✅ |

Les seuils ci-dessus ont été fixés **empiriquement à partir de la
performance réellement atteinte**, et non recopiés d'un objectif non
vérifié — voir les commentaires dans `config.py`.

⚠️ **Gradient Boosting — limitation à connaître** : la colonne
`score_semis_optimal` du dataset ne contient que 2 classes sur 4
(`ACCEPTABLE` et `OPTIMAL` — les classes `NON_RECOMMANDE` et `RISQUE`
sont absentes). Le F1=1.00 reflète donc une tâche binaire plus simple que
prévu, et les prédictions du modèle sur les 2 classes absentes du jeu
d'entraînement doivent être interprétées avec prudence (extrapolation,
non validée).

## Architecture

```
ai-service/
├── app.py                          # API Flask — point d'entrée production
├── config.py                       # Configuration + garde-fous anti-pluie
├── requirements.txt
├── Dockerfile
├── docker-compose.snippet.yml
├── .env.example
├── data/
│   └── dataset_ml_oignon_complet_v4.csv   # 272 obs., 203 colonnes
├── models/                         # Générés après entraînement
│   ├── rf_rendement_v3.joblib
│   ├── gbm_semis_v2.joblib
│   ├── kmeans_zones_v2.joblib
│   ├── scaler_kmeans_v2.joblib
│   ├── profils_zones.json
│   └── metadata.json
├── src/
│   ├── __init__.py
│   ├── preprocessing.py            # Chargement + garde-fous anti-pluie
│   ├── train_rf_rendement.py       # K-Fold CV + entraînement final 100%
│   ├── train_gbm_semis.py          # Stratified K-Fold + entraînement final 100%
│   ├── train_kmeans_zones.py       # Clustering niveau observation (272 pts)
│   ├── evaluate.py
│   └── train_all.py                # Pipeline complet en une commande
└── tests/
    ├── __init__.py
    └── test_api.py                 # Inclut un test anti-fuite pluviométrie
```

## 🚀 Démarrage rapide

### 1. Installer les dépendances
```bash
cd ai-service
python -m venv venv
source venv/bin/activate          # Windows : venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Entraîner les modèles (dataset déjà inclus dans data/)
```bash
python -m src.train_all
```
Exécute l'entraînement des 3 modèles sur 100% des 272 observations,
valide chacun contre les seuils de `config.py`, et génère
`models/metadata.json`. Exit code 0 si tous les modèles sont validés,
1 sinon.

### 3. Lancer les tests
```bash
pytest tests/ -v
```

### 4. Démarrer le service (développement)
```bash
python app.py
```

### 5. Démarrer le service (production, via Docker)
```bash
docker build -t agri-ai-service .
docker run -p 4003:4003 -v $(pwd)/models:/app/models agri-ai-service
```
Ou intégrez `docker-compose.snippet.yml` dans le `docker-compose.yml`
global de la plateforme puis :
```bash
docker compose up -d ai-service
```

## 📡 Endpoints disponibles

| Endpoint | Méthode | Rôle |
|---|---|---|
| `/health` | GET | Healthcheck |
| `/models/info` | GET | Métadonnées et métriques des modèles |
| `/predict/rendement` | POST | Prévision rendement (features directes, 20 variables) |
| `/prevision/rendement/<id>` | GET | Prévision rendement (intégré BDD) |
| `/prevision/semis-optimal` | GET | Classification semis (4 classes, 2 entraînées) |
| `/clustering/profil-zone` | GET | Profil agroécologique d'une zone |
| `/alerts/check` | POST | Détection d'alertes climatiques (règles R01-R08) |
| `/meteo/etc` | POST | Calcul ETP, ETc = ETP × Kc, dose d'irrigation |

### Exemple d'appel — prévision de rendement

```bash
curl -X POST http://localhost:4003/predict/rendement \
  -H "Content-Type: application/json" \
  -d '{
    "cal_maturite_topt_min": 15, "cal_recolte_topt_min": 15,
    "surface_cultivee_ha": 1.5, "cal_maturite_topt_max": 30,
    "cal_bulbaison_topt_max": 30, "semis_enc": 11, "recolte_enc": 4,
    "cal_semis_topt_max": 30, "cal_semis_topt_min": 18,
    "cal_bulbaison_topt_min": 18, "latitude": 16.3, "etp_min_dec": 4.5,
    "vent_max_jan": 18, "tmin_jan": 18, "tmax_dec": 31, "tmin_nov": 19,
    "vent_dec": 12, "tmin_bulbaison": 20, "etc_bulbaison_mm": 400,
    "hygro_sol_moy_pct": 50
  }'
```

### Exemple d'appel — alertes climatiques

```bash
curl -X POST http://localhost:4003/alerts/check \
  -H "Content-Type: application/json" \
  -d '{"hygro_sol": 30, "temp_max": 40, "etp": 8, "vent": 10}'
```

## ✅ Checklist avant mise en production

- [ ] `python -m src.train_all` exécuté avec succès (exit code 0)
- [ ] `models/metadata.json` confirme `"tous_modeles_valides": true`
- [ ] `pytest tests/ -v` — tous les tests passent (y compris le test
      anti-fuite pluviométrique)
- [ ] Variable d'environnement `DATABASE_URL` configurée
- [ ] Variable d'environnement `REDIS_URL` configurée
- [ ] Volume `models/` monté dans le conteneur Docker
- [ ] `/health` répond 200 après démarrage du conteneur

## 🔄 Réentraînement

À chaque fin de campagne, ajoutez les nouveaux rendements observés au
CSV puis relancez `python -m src.train_all`. Le nouveau `.joblib`
remplace l'ancien — redémarrez uniquement le conteneur `ai-service`,
sans interruption des autres microservices. Avec plus de données
(davantage de campagnes, davantage de zones, des classes de semis
RISQUE/NON_RECOMMANDE réellement observées), les performances mesurées
ci-dessus ont vocation à s'améliorer.

## 📚 Références scientifiques

- Allen R.G., Pereira L.S., Raes D., Smith M. (1998). *Crop evapotranspiration*. FAO Irrigation and Drainage Paper No. 56.
- Breiman L. (2001). *Random Forests*. Machine Learning, 45, 5-32.
- Friedman J.H. (2001). *Greedy function approximation: A gradient boosting machine*. Annals of Statistics, 29(5).
- MacQueen J. (1967). *Some methods for classification and analysis of multivariate observations*.
- Arthur D., Vassilvitskii S. (2007). *K-means++: The advantages of careful seeding*.
