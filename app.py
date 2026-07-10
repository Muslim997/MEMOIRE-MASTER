"""
app.py — AI/ML Service AGRI-INTEL IA — API Flask de production
Port 4003 — Génère les prévisions, recommandations et alertes
basées sur les modèles ML entraînés sur 100% des observations.
AUCUNE variable pluviométrique — ni littérale, ni dérivée.
"""
import os
import json
import logging
from datetime import datetime

import joblib
import numpy as np
from flask import Flask, request, jsonify

import config

logging.basicConfig(level=logging.INFO,
                     format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("ai-service")

app = Flask(__name__)

# ════════════════════════════════════════════════════════════════════════
# CHARGEMENT DES MODÈLES AU DÉMARRAGE
# ════════════════════════════════════════════════════════════════════════
MODELS = {}
METADATA = {}


def charger_modeles():
    """Charge tous les modèles .joblib disponibles au démarrage du service."""
    if not config.MODELS_DIR.exists():
        logger.warning("Répertoire models/ introuvable — mode dégradé (mock)")
        return

    for fichier in config.MODELS_DIR.glob("*.joblib"):
        nom = fichier.stem
        try:
            MODELS[nom] = joblib.load(fichier)
            logger.info(f"✅ Modèle chargé : {nom}")
        except Exception as e:
            logger.error(f"❌ Échec chargement {nom} : {e}")

    metadata_path = config.MODELS_DIR / "metadata.json"
    if metadata_path.exists():
        with open(metadata_path, encoding="utf-8") as f:
            METADATA.update(json.load(f))

    profils_path = config.MODELS_DIR / "profils_zones.json"
    if profils_path.exists():
        with open(profils_path, encoding="utf-8") as f:
            METADATA["profils_zones"] = json.load(f)


def get_model(prefix: str):
    """Récupère le modèle le plus récent dont le nom commence par `prefix`."""
    candidats = sorted([n for n in MODELS if n.startswith(prefix)], reverse=True)
    return MODELS[candidats[0]] if candidats else None


charger_modeles()

# ════════════════════════════════════════════════════════════════════════
# CONNEXION BASE DE DONNÉES (optionnelle — mode dégradé si indisponible)
# ════════════════════════════════════════════════════════════════════════
def get_db_connection():
    try:
        import psycopg2
        return psycopg2.connect(config.DATABASE_URL)
    except Exception as e:
        logger.warning(f"PostgreSQL indisponible : {e} — mode dégradé")
        return None


# ════════════════════════════════════════════════════════════════════════
# FONCTIONS MÉTIER — CALCULS HYDRIQUES (ETc = ETP × Kc)
# Cette logique est INDÉPENDANTE du modèle ML de rendement : c'est un
# calcul déterministe FAO Paper 56, utilisé pour le pilotage quotidien
# de l'irrigation (alertes, dose, horaire) — pas pour la prévision de
# rendement, qui est une tâche statistique distincte gérée par le RF.
# ════════════════════════════════════════════════════════════════════════
def calculer_etp_hargreaves(tmoy, tmax, tmin, ra=20.0):
    """ETP par la méthode Hargreaves-Samani (1985) — approximation FAO."""
    delta = tmax - tmin
    if delta <= 0:
        return None
    etp = 0.0023 * (tmoy + 17.8) * np.sqrt(delta) * ra
    return round(max(0, etp), 2)


def calculer_etc(etp, stade):
    """ETc = ETP × Kc — FAO Paper 56 (Allen et al., 1998)."""
    kc = config.KC_OIGNON.get(stade, 0.80)
    return round(etp * kc, 2), kc


# ════════════════════════════════════════════════════════════════════════
# FONCTIONS MÉTIER — GÉNÉRATION DE RECOMMANDATIONS EN LANGAGE NATUREL
# ════════════════════════════════════════════════════════════════════════
def generer_recommandation_rendement(rendement_prevu, rendement_zone_moyen):
    """Transforme une prédiction ML brute en recommandation actionnable."""
    diff = rendement_prevu - rendement_zone_moyen

    if diff > 1.5:
        return {
            "titre": "Parcelle en bonne voie",
            "message": (
                f"Le modèle prévoit un rendement de {rendement_prevu} t/ha, "
                f"supérieur à la moyenne de votre zone ({rendement_zone_moyen} t/ha). "
                f"Maintenez votre plan d'irrigation actuel."
            ),
            "priorite": "normale",
            "actions": [
                "Continuer le plan d'irrigation ETc = ETP × Kc actuel",
                "Surveiller que l'hygrométrie du sol reste > 45%",
            ],
        }
    elif diff < -1.5:
        return {
            "titre": "Action corrective recommandée",
            "message": (
                f"Le modèle prévoit un rendement de {rendement_prevu} t/ha, "
                f"inférieur à la moyenne de votre zone ({rendement_zone_moyen} t/ha). "
                f"Les conditions actuelles semblent défavorables."
            ),
            "priorite": "haute",
            "actions": [
                "Augmenter la fréquence d'irrigation",
                "Vérifier la fertilisation potassique et phosphatée",
                "Contrôler l'absence de stress hydrique (hygro sol)",
            ],
        }
    else:
        return {
            "titre": "Progression normale",
            "message": f"Votre parcelle progresse normalement. Rendement prévu : {rendement_prevu} t/ha.",
            "priorite": "normale",
            "actions": ["Maintenir le plan d'irrigation actuel"],
        }


def generer_alertes_climatiques(valeurs):
    """
    Évalue les seuils d'alerte agronomiques (équivalent des règles IF-THEN).
    valeurs : dict avec hygro_sol, temp_max, etp, vent
    Retourne la liste des alertes déclenchées — sans aucune variable pluie.
    """
    alertes = []
    s = config.SEUILS_ALERTE

    hygro = valeurs.get("hygro_sol")
    temp_max = valeurs.get("temp_max")
    etp = valeurs.get("etp")
    vent = valeurs.get("vent")

    if hygro is not None and hygro < s["hygro_critique"]:
        alertes.append({
            "code": "R07", "type": "stress_hydrique_critique", "priorite": "critique",
            "message": f"Hygrométrie sol critique ({hygro}% < {s['hygro_critique']}%) — "
                       f"irrigation immédiate requise, risque de perte de calibre.",
            "valeur": hygro, "seuil": s["hygro_critique"],
        })
    elif hygro is not None and hygro < s["hygro_alerte"]:
        alertes.append({
            "code": "R01", "type": "stress_hydrique", "priorite": "haute",
            "message": f"Hygrométrie sol basse ({hygro}% < {s['hygro_alerte']}%) — "
                       f"planifiez une irrigation aujourd'hui.",
            "valeur": hygro, "seuil": s["hygro_alerte"],
        })

    if temp_max is not None and temp_max > s["temp_canicule"]:
        if etp is not None and etp > 7:
            alertes.append({
                "code": "R03", "type": "canicule_adaptation", "priorite": "haute",
                "message": f"Canicule détectée ({temp_max}°C) avec ETP élevée — "
                           f"réduisez la dose d'irrigation de 40% et irriguez avant 7h.",
                "valeur": temp_max, "seuil": s["temp_canicule"],
            })
        else:
            alertes.append({
                "code": "R02", "type": "canicule", "priorite": "haute",
                "message": f"Température élevée ({temp_max}°C > {s['temp_canicule']}°C) — "
                           f"reportez toute pulvérisation foliaire.",
                "valeur": temp_max, "seuil": s["temp_canicule"],
            })

    if vent is not None and vent > s["vent_fort"]:
        alertes.append({
            "code": "R06", "type": "vent_fort", "priorite": "normale",
            "message": f"Vent fort ({vent} km/h > {s['vent_fort']} km/h) — "
                       f"interdiction de pulvérisation foliaire.",
            "valeur": vent, "seuil": s["vent_fort"],
        })

    if etp is not None and etp > s["etp_elevee"]:
        alertes.append({
            "code": "R08", "type": "etp_elevee", "priorite": "moyenne",
            "message": f"ETP très élevée ({etp} mm/j > {s['etp_elevee']} mm/j) — "
                       f"augmentez la dose d'irrigation de 20%.",
            "valeur": etp, "seuil": s["etp_elevee"],
        })

    return alertes


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT — Healthcheck
# ════════════════════════════════════════════════════════════════════════
@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "ai-ml-service",
        "version": config.MODEL_VERSION,
        "modeles_charges": list(MODELS.keys()),
        "modeles_disponibles": len(MODELS) > 0,
        "timestamp": datetime.now().isoformat(),
    })


@app.route("/models/info", methods=["GET"])
def models_info():
    """Métadonnées et métriques de tous les modèles déployés."""
    return jsonify({"success": True, "metadata": METADATA})


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 1 — Prévision du rendement (Random Forest)
# Version POST générique (features directes) — pour intégration externe
# ════════════════════════════════════════════════════════════════════════
@app.route("/predict/rendement", methods=["POST"])
def predict_rendement():
    body = request.get_json(force=True)
    try:
        features = np.array([[body[f] for f in config.FEATURES_RF]])
    except KeyError as e:
        return jsonify({"success": False,
                         "message": f"Feature manquante : {e}",
                         "features_requises": config.FEATURES_RF}), 400

    modele_rf = get_model("rf_rendement")
    if modele_rf is not None:
        rendement = float(modele_rf.predict(features)[0])
        rf_meta = METADATA.get("modeles", {}).get("random_forest_rendement", {})
        mae, r2 = rf_meta.get("mae"), rf_meta.get("r2")
    else:
        rendement, mae, r2 = 8.5, None, None  # Mode mock — modèle absent

    rendement_zone_moyen = body.get("rendement_zone_moyen", rendement)
    recommandation = generer_recommandation_rendement(round(rendement, 2), rendement_zone_moyen)

    return jsonify({
        "success": True,
        "rendement_t_ha": round(rendement, 2),
        "mae": mae, "r2": r2,
        "recommandation": recommandation,
        "pluviometrie": False,
    })


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 2 — Prévision du rendement intégrée à la base (par parcelle)
# ════════════════════════════════════════════════════════════════════════
@app.route("/prevision/rendement/<parcelle_id>", methods=["GET"])
def prevision_rendement_parcelle(parcelle_id):
    conn = get_db_connection()
    if conn is None:
        return jsonify({
            "success": True, "mode": "mock",
            "rendement_t_ha": 8.5, "confiance_pct": 80,
            "note": "Base de données indisponible — valeur indicative",
        })

    try:
        cur = conn.cursor()
        cur.execute("""
            SELECT c.stade_actuel, c.jours_cycle, c.irrigation_totale_mm,
                   h.hygro_pct, cl.etp_mm_j, cl.temperature_actuelle,
                   p.latitude, p.region_enc, p.superficie_ha
            FROM cycles_production c
            JOIN hygro_sol_mesures h ON h.parcelle_id = c.parcelle_id
            JOIN parcelles p ON p.id = c.parcelle_id
            JOIN donnees_climatiques cl ON cl.zone = p.region
            WHERE c.parcelle_id = %s AND c.actif = TRUE
            ORDER BY h.created_at DESC LIMIT 1
        """, [parcelle_id])
        row = cur.fetchone()

        if not row:
            return jsonify({"success": False, "message": "Aucun cycle actif trouvé"}), 404

        stade, jours, irrig_totale, hygro, etp, temp, lat, region_enc, superficie = row
        etc, kc = calculer_etc(etp, stade)

        # Construction du vecteur de features dans l'ordre attendu par le
        # modèle — valeurs de substitution raisonnables pour les variables
        # non disponibles en base (calendrier/pédologie de référence).
        valeurs_defaut = {
            "cal_maturite_topt_min": 15, "cal_recolte_topt_min": 15,
            "surface_cultivee_ha": superficie or 1.5, "cal_maturite_topt_max": 30,
            "cal_bulbaison_topt_max": 30, "semis_enc": 11, "recolte_enc": 4,
            "cal_semis_topt_max": 30, "cal_semis_topt_min": 18,
            "cal_bulbaison_topt_min": 18, "latitude": lat, "etp_min_dec": etp * 0.8,
            "vent_max_jan": 18, "tmin_jan": 18, "tmax_dec": temp, "tmin_nov": 18,
            "vent_dec": 12, "tmin_bulbaison": 20, "etc_bulbaison_mm": etc,
            "hygro_sol_moy_pct": hygro,
        }
        features = np.array([[valeurs_defaut[f] for f in config.FEATURES_RF]])

        modele_rf = get_model("rf_rendement")
        rendement = float(modele_rf.predict(features)[0]) if modele_rf is not None else 8.5

        cur.execute("""
            INSERT INTO predictions_ml (modele_nom, parcelle_id, valeur_predite, variables_entree)
            VALUES (%s, %s, %s, %s)
        """, ["RF_Rendement_v3", parcelle_id, rendement,
              json.dumps({"hygro_sol": hygro, "etp": etp, "kc": kc, "pluviometrie": False})])
        conn.commit()

        alertes = generer_alertes_climatiques({
            "hygro_sol": hygro, "temp_max": temp, "etp": etp
        })

        return jsonify({
            "success": True,
            "rendement_t_ha": round(rendement, 2),
            "confiance_pct": 75,
            "stade_actuel": stade,
            "kc_applique": kc,
            "alertes_actives": alertes,
            "pluviometrie": False,
        })
    finally:
        conn.close()


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 3 — Classification du semis optimal (Gradient Boosting)
# ════════════════════════════════════════════════════════════════════════
@app.route("/prevision/semis-optimal", methods=["GET"])
def prevision_semis():
    zone = request.args.get("zone", "Thiès")
    tmax_nov = float(request.args.get("tmax_nov", 32))
    etp_nov = float(request.args.get("etp_nov", 220))
    tmoy_saison = float(request.args.get("tmoy_saison", 25))
    vent_saison = float(request.args.get("vent_saison", 12))
    amplitude = float(request.args.get("amplitude", 16))
    zone_enc = int(request.args.get("zone_enc", 0))

    features = np.array([[tmax_nov, etp_nov, tmoy_saison, vent_saison, amplitude, zone_enc]])

    modele_gbm = get_model("gbm_semis")
    if modele_gbm is not None:
        classe = int(modele_gbm.predict(features)[0])
        probas = modele_gbm.predict_proba(features)[0].tolist()
        confiance = round(max(probas) * 100)
    else:
        classe, confiance = 3, 90  # Mode mock

    conseils = {
        3: "Période idéale pour semer — conditions thermiques et hydriques optimales.",
        2: "Conditions acceptables — surveillez l'évolution des températures.",
        1: "Conditions risquées — envisagez de différer le semis de quelques jours.",
        0: "Semis non recommandé actuellement — attendez une fenêtre plus favorable.",
    }

    classes_entrainees = METADATA.get("modeles", {}).get("gradient_boosting_semis", {}) \
                                  .get("classes", config.GBM_CLASSES)

    return jsonify({
        "success": True,
        "zone": zone,
        "classe": config.GBM_CLASSES.get(classe, str(classe)),
        "classe_id": classe,
        "confiance_pct": confiance,
        "conseil": conseils.get(classe, "Conseil indisponible pour cette classe."),
        "note": "Classes NON_RECOMMANDE/RISQUE absentes du dataset d'entraînement "
                "— prédictions sur ces classes à interpréter avec prudence.",
        "pluviometrie": False,
    })


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 4 — Profil de zone agroécologique (K-Means)
# ════════════════════════════════════════════════════════════════════════
@app.route("/clustering/profil-zone", methods=["GET"])
def profil_zone():
    zone = request.args.get("zone", "Thiès")
    profils_data = METADATA.get("profils_zones", {})
    clusters = profils_data.get("clusters", {})
    zone_vers_cluster = profils_data.get("zone_vers_cluster", {})

    cid = zone_vers_cluster.get(zone)
    if cid is None:
        return jsonify({"success": False, "message": f"Zone '{zone}' non reconnue"}), 404

    profil = clusters.get(str(cid), {})
    kmeans_meta = METADATA.get("modeles", {}).get("kmeans_zones", {})

    return jsonify({
        "success": True,
        "zone": zone,
        "cluster_id": int(cid),
        "zones_similaires": profil.get("zones_representees", []),
        "n_observations_cluster": profil.get("n_observations"),
        "rendement_moyen_zone": profil.get("rendement_moyen"),
        "etp_moy_j_zone": profil.get("etp_moy_j"),
        "silhouette": kmeans_meta.get("silhouette_score"),
        "pluviometrie": False,
    })


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 5 — Génération d'alertes climatiques (temps réel)
# ════════════════════════════════════════════════════════════════════════
@app.route("/alerts/check", methods=["POST"])
def check_alerts():
    """
    Reçoit les données climatiques actuelles d'une parcelle et retourne
    les alertes déclenchées. Appelé par l'Alert Service (CRON horaire)
    ou directement par le frontend pour un contrôle ponctuel.
    """
    body = request.get_json(force=True)
    valeurs = {
        "hygro_sol": body.get("hygro_sol"),
        "temp_max": body.get("temp_max"),
        "etp": body.get("etp"),
        "vent": body.get("vent"),
    }
    alertes = generer_alertes_climatiques(valeurs)

    return jsonify({
        "success": True,
        "nb_alertes": len(alertes),
        "alertes": alertes,
        "valeurs_analysees": valeurs,
        "pluviometrie": False,
    })


# ════════════════════════════════════════════════════════════════════════
# ENDPOINT 6 — Informations météo + calcul ETc (pour affichage producteur)
# ════════════════════════════════════════════════════════════════════════
@app.route("/meteo/etc", methods=["POST"])
def meteo_etc():
    """Calcule ETP, ETc et dose d'irrigation à partir de données météo brutes."""
    body = request.get_json(force=True)
    tmoy = float(body.get("tmoy", 25))
    tmax = float(body.get("tmax", 32))
    tmin = float(body.get("tmin", 18))
    stade = body.get("stade", "grossissement_bulbe")
    systeme = body.get("systeme_irrigation", "aspersion")
    efficience = {"goutte_a_goutte": 0.90, "aspersion": 0.75, "submersion": 0.60}.get(systeme, 0.75)

    etp = calculer_etp_hargreaves(tmoy, tmax, tmin)
    if etp is None:
        return jsonify({"success": False, "message": "Données thermiques incohérentes"}), 400

    etc, kc = calculer_etc(etp, stade)
    dose_brute = round(etc / efficience, 2)

    canicule = tmax >= config.SEUILS_ALERTE["temp_canicule"]
    if canicule:
        dose_brute = round(dose_brute * 0.60, 2)
        heure_conseillee = "05:30"
    else:
        heure_conseillee = "06:00"

    return jsonify({
        "success": True,
        "etp_mm_j": etp,
        "kc_applique": kc,
        "stade": stade,
        "etc_mm_j": etc,
        "dose_brute_mm": dose_brute,
        "heure_conseillee": heure_conseillee,
        "canicule_detectee": canicule,
        "formule": "ETc = ETP × Kc (FAO Paper 56)",
        "pluviometrie": False,
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=config.API_PORT, debug=False)
