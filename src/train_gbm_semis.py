"""
train_gbm_semis.py — Entraînement du Gradient Boosting Classifier
Cible : score_semis_optimal (0=Non recommandé, 1=Risqué, 2=Acceptable, 3=Optimal)
Référence : Friedman J.H. (2001). Greedy function approximation. Ann. Stat., 29.

MÉTHODOLOGIE : validation croisée stratifiée K-Fold (5 plis) sur les 272
observations, puis réentraînement du modèle final sur 100% des données.
"""
import joblib
import json
import sys
from pathlib import Path
from datetime import datetime

import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import (f1_score, roc_auc_score, accuracy_score,
                              classification_report)

sys.path.append(str(Path(__file__).resolve().parent.parent))
import config
from src.preprocessing import charger_dataset, preparer_donnees_gbm


def entrainer_gbm():
    print("\n" + "=" * 70)
    print("  ENTRAÎNEMENT GRADIENT BOOSTING — Classification semis optimal")
    print("=" * 70)

    df = charger_dataset()
    X, y = preparer_donnees_gbm(df)

    n_classes_presentes = len(np.unique(y))
    classes_absentes = sorted(set(config.GBM_CLASSES.keys()) - set(np.unique(y).tolist()))
    if classes_absentes:
        noms_absents = [config.GBM_CLASSES[c] for c in classes_absentes]
        print(f"  ⚠️ Classes absentes du dataset : {classes_absentes} ({noms_absents}) — "
              f"le modèle ne pourra pas être validé sur ces classes")

    # Taille de la plus petite classe RÉELLEMENT présente (pas bincount,
    # qui compterait à tort 0 pour les classes absentes du dataset)
    effectifs_classes = np.unique(y, return_counts=True)[1]
    taille_min_classe = int(effectifs_classes.min())
    n_splits = min(config.N_SPLITS_CV, taille_min_classe)
    if n_splits < config.N_SPLITS_CV:
        print(f"  ⚠️ Classe minoritaire ({taille_min_classe} obs.) trop petite pour "
              f"{config.N_SPLITS_CV} plis — réduction à {n_splits} plis")
    skf = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=config.RANDOM_STATE)

    print(f"\n🔍 Validation croisée stratifiée ({n_splits} plis, {len(X)} obs., "
          f"{n_classes_presentes} classes)...")

    gbm_cv = GradientBoostingClassifier(**config.GBM_PARAMS)

    # ─── Prédictions out-of-fold (chaque obs. prédite par un modèle qui ne
    #     l'a pas vue pendant son propre pli) — équivalent honnête d'un test
    #     hors-échantillon, mais en utilisant 100% des données pour évaluer ─
    y_pred_oof = cross_val_predict(gbm_cv, X, y, cv=skf, method="predict")
    y_proba_oof = cross_val_predict(gbm_cv, X, y, cv=skf, method="predict_proba")

    f1 = f1_score(y, y_pred_oof, average="macro")
    acc = accuracy_score(y, y_pred_oof)
    try:
        auc = roc_auc_score(y, y_proba_oof, multi_class="ovr", average="macro")
    except ValueError:
        auc = None

    print(f"\n📊 PERFORMANCE — Prédictions out-of-fold sur {len(X)} observations :")
    print(f"   F1-score macro : {f1:.3f}  (objectif > {config.OBJECTIFS['gbm_f1_min']})")
    if auc:
        print(f"   AUC-ROC macro  : {auc:.3f}  (objectif > {config.OBJECTIFS['gbm_auc_min']})")
    print(f"   Précision      : {acc:.3f}")

    statut = "✅ VALIDÉ" if f1 >= config.OBJECTIFS["gbm_f1_min"] else "❌ À AMÉLIORER"
    print(f"   Statut : {statut}")

    print(f"\n📋 Rapport de classification (out-of-fold) :")
    classes_presentes = sorted(np.unique(y))
    noms_classes = [config.GBM_CLASSES[c] for c in classes_presentes]
    print(classification_report(y, y_pred_oof, target_names=noms_classes, zero_division=0))

    # ─── Réentraînement final sur 100% des observations ────────────────────
    print(f"\n🏗️  Réentraînement du modèle final sur l'intégralité des "
          f"{len(X)} observations (production)...")
    modele_final = GradientBoostingClassifier(**config.GBM_PARAMS)
    modele_final.fit(X, y)

    # ─── Sérialisation ───────────────────────────────────────────────────
    model_path = config.MODELS_DIR / "gbm_semis_v2.joblib"
    joblib.dump(modele_final, model_path)
    print(f"💾 Modèle sauvegardé : {model_path}")

    return {
        "modele": "GradientBoostingClassifier",
        "version": "v2",
        "methodologie": f"{n_splits}-fold Stratified CV (out-of-fold) pour évaluation "
                         f"+ entraînement final sur 100% des données",
        "cible": config.TARGET_GBM,
        "features": config.FEATURES_GBM,
        "classes": config.GBM_CLASSES,
        "f1_score": round(float(f1), 4),
        "auc_roc": round(float(auc), 4) if auc else None,
        "accuracy": round(float(acc), 4),
        "n_observations_total": len(X),
        "n_observations_entrainement_final": len(X),
        "date_entrainement": datetime.now().isoformat(),
        "pluviometrie": False,
        "valide": bool(f1 >= config.OBJECTIFS["gbm_f1_min"]),
    }


if __name__ == "__main__":
    resultats = entrainer_gbm()
    print(f"\n{json.dumps(resultats, indent=2, ensure_ascii=False)}")
