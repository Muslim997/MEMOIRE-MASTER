exports.getRecommandations = async (req, res) => {
    res.json([
        { id: 1, type: 'irrigation', priorite: 'haute',   titre: 'Irrigation urgente — Stress hydrique détecté', description: 'Hygrométrie sol : 42% (< seuil 45%). Irriguer 25mm ce soir entre 18h et 20h.', raisonnement: 'Règle IF hygrometrie < 45% THEN irrigation urgente. Modèle : Random Forest (confiance 91%)', confiance: 91, age: 'Il y a 2h', appliquee: false },
        { id: 2, type: 'fertilisation', priorite: 'moyenne', titre: 'Apport en azote recommandé', description: 'Phase de grossissement — apport de 50kg N/ha recommandé', raisonnement: 'IF phase = grossissement AND culture = oignon THEN apport azote. Confiance 87%', confiance: 87, age: 'Il y a 5h', appliquee: false },
    ]);
};

exports.getBesoinIrrigation = async (req, res) => {
    res.json({ parcelle: req.params.id, dose: 25, frequence: 'quotidienne', periode: '18h-20h' });
};

exports.getPrevisionRendement = async (req, res) => {
    res.json({ parcelle: req.params.id, valeur: '8.5 t/ha', confiance: 91, modele: 'Random Forest', mae: '0.42 t/ha' });
};

exports.getSemisOptimal = async (req, res) => {
    res.json({ fenetre: '15 Mai – 15 Juin', confiance: 92, modele: 'Gradient Boosting', f1: '0.87' });
};

exports.getProfilZone = async (req, res) => {
    res.json({ nom: 'Zone A — Semi-aride fertile', cluster: 2, total: 5, confiance: 72, modele: 'K-Means (k=5)', silhouette: '0.72' });
};