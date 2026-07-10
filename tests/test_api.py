"""
test_api.py — Tests pytest de l'API AI/ML Service AGRI-INTEL IA
Exécution : pytest tests/test_api.py -v
"""
import pytest
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))
import config
from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


def test_health(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json()["status"] == "ok"


def test_predict_rendement(client):
    # Construit dynamiquement un payload couvrant toutes les FEATURES_RF
    # actuelles — robuste si la liste de features évolue.
    valeurs_exemple = {
        "cal_maturite_topt_min": 15, "cal_recolte_topt_min": 15,
        "surface_cultivee_ha": 1.5, "cal_maturite_topt_max": 30,
        "cal_bulbaison_topt_max": 30, "semis_enc": 11, "recolte_enc": 4,
        "cal_semis_topt_max": 30, "cal_semis_topt_min": 18,
        "cal_bulbaison_topt_min": 18, "latitude": 16.3, "etp_min_dec": 4.5,
        "vent_max_jan": 18, "tmin_jan": 18, "tmax_dec": 31, "tmin_nov": 19,
        "vent_dec": 12, "tmin_bulbaison": 20, "etc_bulbaison_mm": 400,
        "hygro_sol_moy_pct": 50,
    }
    payload = {f: valeurs_exemple[f] for f in config.FEATURES_RF}
    res = client.post("/predict/rendement", json=payload)
    data = res.get_json()
    assert res.status_code == 200
    assert data["success"] is True
    assert data["rendement_t_ha"] > 0
    assert data["pluviometrie"] is False


def test_predict_rendement_feature_manquante(client):
    res = client.post("/predict/rendement", json={})
    assert res.status_code == 400


def test_semis_optimal(client):
    res = client.get("/prevision/semis-optimal", query_string={
        "zone": "Thiès", "tmax_nov": 30, "etp_nov": 200
    })
    data = res.get_json()
    assert res.status_code == 200
    assert data["classe"] in ["OPTIMAL", "ACCEPTABLE", "RISQUE", "NON_RECOMMANDE"]


def test_meteo_etc(client):
    res = client.post("/meteo/etc", json={
        "tmoy": 30, "tmax": 37, "tmin": 23, "stade": "grossissement_bulbe"
    })
    data = res.get_json()
    assert res.status_code == 200
    assert data["kc_applique"] == 0.85   # Kc bulbaison FAO
    assert data["pluviometrie"] is False
    # Aucune donnée de pluie utilisée dans le calcul — seul le champ de
    # confirmation explicite "pluviometrie" peut contenir ce radical.
    cles_interdites = {"pluie_mm", "precipitation_mm", "rain_mm", "pluvio_mm"}
    assert cles_interdites.isdisjoint(data.keys())


def test_alerts_stress_hydrique(client):
    res = client.post("/alerts/check", json={"hygro_sol": 40, "temp_max": 30, "etp": 5, "vent": 10})
    data = res.get_json()
    codes = [a["code"] for a in data["alertes"]]
    assert "R01" in codes   # hygro_sol < 45 → alerte


def test_alerts_canicule_critique(client):
    res = client.post("/alerts/check", json={"hygro_sol": 30, "temp_max": 40, "etp": 8, "vent": 10})
    data = res.get_json()
    codes = [a["code"] for a in data["alertes"]]
    assert "R07" in codes   # hygro_sol < 35 → critique
    assert "R03" in codes   # canicule + ETP élevée


def test_aucune_variable_pluviometrique_dans_config():
    """Vérifie qu'aucune feature ML — y compris dérivée — ne référence la pluie."""
    toutes_features = set(config.FEATURES_RF) | set(config.FEATURES_GBM) | set(config.FEATURES_KMEANS)
    violations_textuelles = [f for f in toutes_features
                              if any(m in f.lower() for m in ["pluie", "pluvio", "rain", "precip"])]
    assert not violations_textuelles
    violations_derivees = toutes_features & set(config.EXCLUSIONS_AGRONOMIQUES)
    assert not violations_derivees


def test_models_info(client):
    res = client.get("/models/info")
    data = res.get_json()
    assert res.status_code == 200
    assert data["success"] is True
