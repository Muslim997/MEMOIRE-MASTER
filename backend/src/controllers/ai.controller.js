exports.getRecommandations = async (req, res) => {

    res.json([
        {
            id: 1,
            titre: "Irrigation",
            message: "Arroser demain matin",
            niveau: "MOYEN"
        },
        {
            id: 2,
            titre: "Engrais",
            message: "Ajouter du NPK cette semaine",
            niveau: "IMPORTANT"
        }
    ]);

};

exports.getBesoinIrrigation = async (req, res) => {

    res.json({
        parcelle: req.params.id,
        besoin: "45 mm",
        humidite: "62 %",
        recommandation: "Irriguer dans 24h"
    });

};

exports.getPrevisionRendement = async (req, res) => {

    res.json({
        parcelle: req.params.id,
        rendement: "26 tonnes/ha"
    });

};

exports.getSemisOptimal = async (req, res) => {

    res.json({
        date: "15 novembre",
        confiance: "92%"
    });

};