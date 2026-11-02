exports.getActives = async (req, res) => {
    res.json([
        { id: 1, type: 'temperature', severite: 'haute',   titre: 'Canicule vendredi — T° > 40°C', description: 'Irriguer avant 7h ou après 19h. Réduire dose à 15mm.', age: 'Il y a 1h',  traitee: false },
        { id: 2, type: 'hygro',       severite: 'moyenne', titre: 'Stress hydrique — Hygrométrie sol 42%', description: 'Seuil critique : 45% · Actuel : 42%', age: 'Il y a 3h', prog: 42, traitee: false },
    ]);
};

exports.getToutes = async (req, res) => {
    res.json([]);
};

exports.getHistorique = async (req, res) => {
    res.json([
        { date: '02 Avr.', type: 'Stress hydrique (42%)', sev: 'Moyenne', st: 'Traitée' },
        { date: '28 Mar.', type: 'Canicule 39°C',         sev: 'Haute',   st: 'Traitée' },
        { date: '15 Mar.', type: 'ETP élevée >7mm/j',     sev: 'Moyenne', st: 'Traitée' },
    ]);
};

exports.acquitter = async (req, res) => {
    res.json({ message: 'Alerte acquittée', id: req.params.id });
};
