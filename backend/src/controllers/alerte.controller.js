exports.getActives = async (req, res) => {

    res.json([
        {
            id: 1,
            type: "METEO",
            message: "Vent fort prévu demain.",
            niveau: "IMPORTANT"
        },
        {
            id: 2,
            type: "IRRIGATION",
            message: "Arrosez votre parcelle aujourd'hui.",
            niveau: "MOYEN"
        }
    ]);

};

exports.getToutes = async (req, res) => {

    res.json([]);

};