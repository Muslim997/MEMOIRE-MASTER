"""
train_kmeans_zones.py — Entraînement du K-Means (segmentation agroécologique)
Référence : MacQueen J. (1967) ; Arthur & Vassilvitskii (2007) K-Means++.

MÉTHODOLOGIE : clustering au niveau de CHAQUE observation (272 lignes),
et non au niveau de la zone agrégée (8 points) — un clustering sur 8
points pour 5 clusters est statistiquement fragile. Le profil de chaque
zone géographique est ensuite dérivé par vote majoritaire des clusters
de ses observations, ce qui exploite l'intégralité des 272 lignes.
"""
import joblib
import json
import sys
from pathlib import Path
from datetime import datetime
from collections import Counter

import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

sys.path.append(str(Path(__file__).resolve().parent.parent))
import config
from src.preprocessing import charger_dataset, preparer_donnees_kmeans


def entrainer_kmeans():
    print("\n" + "=" * 70)
    print(f"  ENTRAÎNEMENT K-MEANS — Segmentation agroécologique (k={config.K_CLUSTERS})")
    print("=" * 70)

    df = charger_dataset()
    X_scaled, df_full, scaler = preparer_donnees_kmeans(df)

    kmeans = KMeans(
        n_clusters=config.K_CLUSTERS,
        init="k-means++",
        n_init=20,
        random_state=config.RANDOM_STATE,
    )
    labels = kmeans.fit_predict(X_scaled)
    df_full = df_full.copy()
    df_full["cluster_id"] = labels

    sil = silhouette_score(X_scaled, labels)
    print(f"\n📊 Silhouette Score (sur les {len(X_scaled)} observations) : {sil:.3f}  "
          f"(objectif > {config.OBJECTIFS['kmeans_silhouette_min']})")
    statut = "✅ VALIDÉ" if sil >= config.OBJECTIFS["kmeans_silhouette_min"] else "❌ À AMÉLIORER"
    print(f"   Statut : {statut}")

    # ─── Profil de zone par vote majoritaire des clusters d'observations ──
    print(f"\n🗺️  Profil agroécologique par zone (vote majoritaire sur "
          f"{len(df_full)} observations) :")
    profils = {}
    zone_vers_cluster = {}

    for cid in sorted(df_full["cluster_id"].unique()):
        obs_cluster = df_full[df_full["cluster_id"] == cid]
        rend_moy = obs_cluster["rendement_t_ha"].mean()
        etp_moy = obs_cluster["etp_moy_jour_saison_mm"].mean()
        zones_du_cluster = sorted(obs_cluster["zone"].unique().tolist())
        profils[int(cid)] = {
            "zones_representees": zones_du_cluster,
            "n_observations": int(len(obs_cluster)),
            "rendement_moyen": round(float(rend_moy), 2),
            "etp_moy_j": round(float(etp_moy), 2),
        }
        print(f"   Cluster {cid} ({len(obs_cluster)} obs.) : {', '.join(zones_du_cluster)}")
        print(f"      → Rendement moyen={rend_moy:.1f} t/ha | ETP moyen={etp_moy:.2f} mm/j")

    # Zone → cluster dominant (vote majoritaire des observations de la zone)
    for zone in sorted(df_full["zone"].unique()):
        obs_zone = df_full[df_full["zone"] == zone]
        cluster_dominant = Counter(obs_zone["cluster_id"]).most_common(1)[0][0]
        zone_vers_cluster[zone] = int(cluster_dominant)

    print(f"\n🗺️  Affectation zone → cluster dominant :")
    for zone, cid in zone_vers_cluster.items():
        print(f"   {zone:20s} → Cluster {cid}")

    # ─── Sérialisation modèle + scaler + profils ───────────────────────────
    joblib.dump(kmeans, config.MODELS_DIR / "kmeans_zones_v2.joblib")
    joblib.dump(scaler, config.MODELS_DIR / "scaler_kmeans_v2.joblib")

    profils_export = {
        "clusters": profils,
        "zone_vers_cluster": zone_vers_cluster,
    }
    with open(config.MODELS_DIR / "profils_zones.json", "w", encoding="utf-8") as f:
        json.dump(profils_export, f, indent=2, ensure_ascii=False)
    print(f"\n💾 Modèle, scaler et profils de zones sauvegardés")

    return {
        "modele": "KMeans",
        "version": "v2",
        "methodologie": "Clustering au niveau observation (272 lignes) + "
                         "profil de zone par vote majoritaire",
        "k": config.K_CLUSTERS,
        "features": config.FEATURES_KMEANS,
        "silhouette_score": round(float(sil), 4),
        "n_observations_total": len(X_scaled),
        "profils_clusters": profils,
        "zone_vers_cluster": zone_vers_cluster,
        "date_entrainement": datetime.now().isoformat(),
        "pluviometrie": False,
        "valide": bool(sil >= config.OBJECTIFS["kmeans_silhouette_min"]),
    }


if __name__ == "__main__":
    resultats = entrainer_kmeans()
    print(f"\n{json.dumps(resultats, indent=2, ensure_ascii=False)}")
