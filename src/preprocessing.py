"""
preprocessing.py — Chargement, nettoyage et préparation du dataset
AGRI-INTEL IA pour l'entraînement des modèles ML sur l'intégralité
des observations disponibles.
"""
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parent.parent))
import config


def charger_dataset() -> pd.DataFrame:
    """Charge le dataset et vérifie son intégrité avant tout entraînement."""
    df = pd.read_csv(config.DATASET_PATH)

    # ─── Garde-fou anti-pluviométrie (1/2) — filtre textuel sur les noms ──
    colonnes_interdites = [c for c in df.columns
                            if any(m in c.lower() for m in
                                   ["pluie", "pluvio", "rain", "precip"])]
    if colonnes_interdites:
        raise ValueError(
            f"⚠️ Variables pluviométriques détectées : {colonnes_interdites} "
            f"— interdites en saison sèche AGRI-INTEL IA"
        )

    # ─── Garde-fou anti-pluviométrie (2/2) — exclusions documentées ───────
    # Certaines variables (ex: "annee_secheresse_int") sont DÉRIVÉES d'un
    # déficit pluviométrique sans porter ce mot dans leur nom littéral.
    # Elles sont explicitement bannies des features ML — voir config.py.
    features_toutes = set(config.FEATURES_RF) | set(config.FEATURES_GBM) | set(config.FEATURES_KMEANS)
    violations = features_toutes & set(config.EXCLUSIONS_AGRONOMIQUES)
    if violations:
        raise ValueError(
            f"⚠️ Variable(s) dérivée(s) de la pluviométrie présente(s) dans les "
            f"features ML : {violations} — voir EXCLUSIONS_AGRONOMIQUES dans config.py"
        )

    # ─── Vérification valeurs manquantes ──────────────────────────────────
    n_missing = df.isnull().sum().sum()
    if n_missing > 0:
        print(f"⚠️ {n_missing} valeurs manquantes détectées — imputation médiane")
        num_cols = df.select_dtypes(include=[np.number]).columns
        df[num_cols] = df[num_cols].fillna(df[num_cols].median())

    n_annees = df["annee"].nunique() if "annee" in df.columns else "?"
    n_zones = df["zone"].nunique() if "zone" in df.columns else "?"
    print(f"✅ Dataset chargé : {len(df)} lignes × {len(df.columns)} colonnes "
          f"({n_annees} années, {n_zones} zones)")
    return df


def preparer_donnees_rf(df: pd.DataFrame):
    """
    Prépare X/y pour le Random Forest Regressor (rendement) sur
    l'intégralité des observations — aucune ligne n'est mise de côté.
    """
    X = df[config.FEATURES_RF].values
    y = df[config.TARGET_RF].values
    print(f"  Random Forest — {len(X)} observations utilisées (100% du dataset)")
    return X, y


def preparer_donnees_gbm(df: pd.DataFrame):
    """
    Prépare X/y pour le Gradient Boosting Classifier (semis optimal)
    sur l'intégralité des observations.
    """
    X = df[config.FEATURES_GBM].values
    y = df[config.TARGET_GBM].values
    print(f"  Gradient Boosting — {len(X)} observations utilisées (100% du dataset)")
    return X, y


def preparer_donnees_kmeans(df: pd.DataFrame):
    """
    Prépare et normalise les données pour le K-Means au niveau de
    CHAQUE observation (272 lignes) — et non au niveau zone agrégée
    (8 points), pour garantir un clustering statistiquement robuste.
    """
    X = df[config.FEATURES_KMEANS].copy()
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    print(f"  K-Means — {len(X_scaled)} observations utilisées (100% du dataset)")
    return X_scaled, df, scaler


if __name__ == "__main__":
    df = charger_dataset()
    print("✅ Preprocessing validé — toutes les observations seront utilisées")
