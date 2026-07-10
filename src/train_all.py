"""
train_all.py — PIPELINE COMPLET D'ENTRAÎNEMENT AGRI-INTEL IA
Exécute l'intégralité du processus : entraînement des 3 modèles sur
TOUTES les observations disponibles, évaluation par validation croisée,
validation des seuils, et génération du rapport final.

Usage :
    python -m src.train_all
"""
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

from src.train_rf_rendement import entrainer_rf
from src.train_gbm_semis import entrainer_gbm
from src.train_kmeans_zones import entrainer_kmeans
from src.evaluate import generer_rapport_final


def main():
    print("\n" + "🌿" * 35)
    print("  PIPELINE D'ENTRAÎNEMENT COMPLET — AGRI-INTEL IA")
    print("  3 modèles ML — 100% des observations — 0 variable pluviométrique")
    print("🌿" * 35)

    resultats_rf = entrainer_rf()
    resultats_gbm = entrainer_gbm()
    resultats_kmeans = entrainer_kmeans()

    rapport = generer_rapport_final(resultats_rf, resultats_gbm, resultats_kmeans)

    if not rapport["tous_modeles_valides"]:
        print("\n⚠️  Au moins un modèle n'atteint pas ses objectifs.")
        print("    Vérifiez les hyperparamètres ou enrichissez le dataset avant déploiement.")
        sys.exit(1)

    print("\n✅ Tous les modèles sont validés — déploiement autorisé.")
    sys.exit(0)


if __name__ == "__main__":
    main()
