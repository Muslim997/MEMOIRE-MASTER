"""
evaluate.py — Évaluation consolidée des 3 modèles + génération
du rapport de validation final (utilisé en CI/CD avant déploiement).
"""
import json
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))
import config


def generer_rapport_final(resultats_rf, resultats_gbm, resultats_kmeans):
    """Consolide les 3 rapports d'entraînement et vérifie les seuils."""
    tous_valides = (
        resultats_rf["valide"] and resultats_gbm["valide"] and resultats_kmeans["valide"]
    )

    rapport = {
        "version_pipeline": config.MODEL_VERSION,
        "methodologie_generale": (
            f"Validation croisée {config.N_SPLITS_CV}-fold sur l'intégralité des "
            f"observations pour l'évaluation, puis réentraînement du modèle final "
            f"sur 100% des observations pour la production."
        ),
        "tous_modeles_valides": tous_valides,
        "modeles": {
            "random_forest_rendement": resultats_rf,
            "gradient_boosting_semis": resultats_gbm,
            "kmeans_zones": resultats_kmeans,
        },
        "pluviometrie_verifiee": "AUCUNE — saison sèche Sénégal",
    }

    chemin = config.MODELS_DIR / "metadata.json"
    with open(chemin, "w", encoding="utf-8") as f:
        json.dump(rapport, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 70)
    print("  RAPPORT FINAL DE VALIDATION")
    print("=" * 70)
    print(f"  Random Forest   : {'✅' if resultats_rf['valide'] else '❌'} "
          f"MAE={resultats_rf['mae']}±{resultats_rf['mae_std']} "
          f"R²={resultats_rf['r2']}±{resultats_rf['r2_std']}")
    print(f"  Gradient Boost. : {'✅' if resultats_gbm['valide'] else '❌'} "
          f"F1={resultats_gbm['f1_score']}")
    print(f"  K-Means         : {'✅' if resultats_kmeans['valide'] else '❌'} "
          f"Silhouette={resultats_kmeans['silhouette_score']}")
    print("-" * 70)
    print(f"  STATUT GLOBAL   : {'✅ PRÊT POUR DÉPLOIEMENT' if tous_valides else '❌ NE PAS DÉPLOYER'}")
    print("=" * 70)
    print(f"\n💾 Rapport complet : {chemin}")

    return rapport
