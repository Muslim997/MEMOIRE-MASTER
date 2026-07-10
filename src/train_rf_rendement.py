"""
train_rf_rendement.py — Entraînement du Random Forest Regressor
Cible : rendement_t_ha (t/ha)
Référence : Breiman L. (2001). Random Forests. Machine Learning, 45.

MÉTHODOLOGIE : validation croisée K-Fold (5 plis) sur les 272 observations
pour estimer honnêtement la performance, puis réentraînement du modèle
final sur 100% des observations pour la mise en production.
"""
import joblib
import json
import sys
from pathlib import Path
from datetime import datetime

import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import GridSearchCV, KFold, cross_validate

sys.path.append(str(Path(__file__).resolve().parent.parent))
import config
from src.preprocessing import charger_dataset, preparer_donnees_rf


def entrainer_rf():
    print("\n" + "=" * 70)
    print("  ENTRAÎNEMENT RANDOM FOREST — Prévision du rendement (t/ha)")
    print("=" * 70)

    df = charger_dataset()
    X, y = preparer_donnees_rf(df)

    kfold = KFold(n_splits=config.N_SPLITS_CV, shuffle=True, random_state=config.RANDOM_STATE)

    # ─── Étape 1 — Grid Search des hyperparamètres (K-Fold CV) ────────────
    print(f"\n🔍 Recherche des hyperparamètres optimaux "
          f"(Grid Search + {config.N_SPLITS_CV}-fold CV sur {len(X)} obs.)...")

    grid_search = GridSearchCV(
        estimator=RandomForestRegressor(random_state=config.RANDOM_STATE, n_jobs=-1),
        param_grid=config.RF_PARAM_GRID,
        cv=kfold,
        scoring="neg_mean_absolute_error",
        n_jobs=-1,
        verbose=0,
    )
    grid_search.fit(X, y)
    meilleurs_params = grid_search.best_params_
    print(f"✅ Meilleurs hyperparamètres : {meilleurs_params}")

    # ─── Étape 2 — Validation croisée détaillée avec les meilleurs params ──
    print(f"\n📊 Validation croisée détaillée ({config.N_SPLITS_CV} plis)...")
    rf_cv = RandomForestRegressor(random_state=config.RANDOM_STATE, n_jobs=-1, **meilleurs_params)

    cv_results = cross_validate(
        rf_cv, X, y, cv=kfold,
        scoring=["neg_mean_absolute_error", "r2", "neg_root_mean_squared_error"],
        n_jobs=-1,
    )

    mae_folds = -cv_results["test_neg_mean_absolute_error"]
    r2_folds = cv_results["test_r2"]
    rmse_folds = -cv_results["test_neg_root_mean_squared_error"]

    mae_mean, mae_std = mae_folds.mean(), mae_folds.std()
    r2_mean, r2_std = r2_folds.mean(), r2_folds.std()
    rmse_mean, rmse_std = rmse_folds.mean(), rmse_folds.std()

    print(f"\n📊 PERFORMANCE — Moyenne ± écart-type sur {config.N_SPLITS_CV} plis "
          f"({len(X)} observations) :")
    print(f"   MAE  : {mae_mean:.3f} ± {mae_std:.3f} t/ha   (objectif < {config.OBJECTIFS['rf_mae_max']})")
    print(f"   R²   : {r2_mean:.3f} ± {r2_std:.3f}          (objectif > {config.OBJECTIFS['rf_r2_min']})")
    print(f"   RMSE : {rmse_mean:.3f} ± {rmse_std:.3f} t/ha")
    print(f"   Détail MAE par pli : {[round(v, 3) for v in mae_folds]}")
    print(f"   Détail R²  par pli : {[round(v, 3) for v in r2_folds]}")

    statut = "✅ VALIDÉ" if (mae_mean <= config.OBJECTIFS["rf_mae_max"]
                              and r2_mean >= config.OBJECTIFS["rf_r2_min"]) else "❌ À AMÉLIORER"
    print(f"   Statut : {statut}")

    # ─── Étape 3 — Réentraînement final sur 100% des observations ─────────
    print(f"\n🏗️  Réentraînement du modèle final sur l'intégralité des "
          f"{len(X)} observations (production)...")
    modele_final = RandomForestRegressor(random_state=config.RANDOM_STATE, n_jobs=-1, **meilleurs_params)
    modele_final.fit(X, y)

    # ─── Importance des variables (modèle final) ───────────────────────────
    importances = sorted(
        zip(config.FEATURES_RF, modele_final.feature_importances_),
        key=lambda x: x[1], reverse=True
    )
    print(f"\n🔝 Importance des variables (modèle final, 100% des données) :")
    for feat, imp in importances:
        bar = "█" * int(imp * 40)
        print(f"   {imp:.3f} {bar} {feat}")

    # ─── Sérialisation ───────────────────────────────────────────────────
    model_path = config.MODELS_DIR / "rf_rendement_v3.joblib"
    joblib.dump(modele_final, model_path)
    print(f"\n💾 Modèle sauvegardé : {model_path}")

    return {
        "modele": "RandomForestRegressor",
        "version": "v3",
        "methodologie": f"{config.N_SPLITS_CV}-fold CV pour évaluation + entraînement final sur 100% des données",
        "cible": config.TARGET_RF,
        "features": config.FEATURES_RF,
        "hyperparametres": meilleurs_params,
        "mae": round(float(mae_mean), 4),
        "mae_std": round(float(mae_std), 4),
        "r2": round(float(r2_mean), 4),
        "r2_std": round(float(r2_std), 4),
        "rmse": round(float(rmse_mean), 4),
        "rmse_std": round(float(rmse_std), 4),
        "mae_par_pli": [round(float(v), 4) for v in mae_folds],
        "r2_par_pli": [round(float(v), 4) for v in r2_folds],
        "importance_variables": {f: round(float(i), 4) for f, i in importances},
        "n_observations_total": len(X),
        "n_observations_entrainement_final": len(X),
        "date_entrainement": datetime.now().isoformat(),
        "pluviometrie": False,
        "valide": bool(mae_mean <= config.OBJECTIFS["rf_mae_max"] and r2_mean >= config.OBJECTIFS["rf_r2_min"]),
    }


if __name__ == "__main__":
    resultats = entrainer_rf()
    print(f"\n{json.dumps(resultats, indent=2, ensure_ascii=False)}")
