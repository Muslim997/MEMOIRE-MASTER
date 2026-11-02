const Climat = require('../models/climat.model');

exports.getCurrent = async (req, res) => {
    const { zone } = req.query;
    res.json({
        zone:        zone || 'Thiès',
        temp:        34,
        etp:         6.2,
        hygro:       42,
        humidite:    58,
        vent:        12,
        description: 'Partiellement nuageux',
        icon:        '⛅',
    });
};

exports.getForecast = async (req, res) => {
    res.json([
        { jour: 'Auj.', temp: 34, icon: '⛅' },
        { jour: 'Jeu.',  temp: 37, icon: '☀️' },
        { jour: 'Ven.',  temp: 41, icon: '🌡️' },
        { jour: 'Sam.',  temp: 35, icon: '🌤️' },
        { jour: 'Dim.',  temp: 33, icon: '☀️' },
        { jour: 'Lun.',  temp: 31, icon: '⛅' },
        { jour: 'Mar.',  temp: 33, icon: '☀️' },
    ]);
};

exports.getETP = async (req, res) => {
    res.json({ zone: req.query.zone || 'Thiès', etp: 6.2 });
};

exports.getHygroSol = async (req, res) => {
    res.json({ parcelle: req.params.id, hygro: 42 });
};

exports.getStressHydrique = async (req, res) => {
    res.json({ parcelle: req.params.id, niveau: 'moyen', hygro: 42 });
};

exports.getPlanIrrigation = async (req, res) => {
    res.json({
        parcelle: req.params.id,
        dose:      25,
        frequence: 'quotidienne',
        periode:   '18h-20h',
        jours: [
            { j: 'Mer.', dose: '25mm', h: '18h–20h', n: 'Urgente' },
            { j: 'Jeu.', dose: '20mm', h: '6h–8h',   n: 'Standard' },
            { j: 'Ven.', dose: '15mm', h: '5h30–7h', n: 'Canicule' },
            { j: 'Sam.', dose: '22mm', h: '18h–20h', n: 'Reprise' },
        ],
    });
};

exports.getHistoTemp = async (req, res) => {
    res.json([
        { j: 'J-30', v: 32 }, { j: 'J-25', v: 33 }, { j: 'J-20', v: 34 },
        { j: 'J-15', v: 35 }, { j: 'J-10', v: 34 }, { j: 'J-5',  v: 33 }, { j: 'Auj.', v: 34 },
    ]);
};

exports.getHistoETP = async (req, res) => {
    res.json([
        { j: 'J-30', v: 4.8 }, { j: 'J-25', v: 5.1 }, { j: 'J-20', v: 5.5 },
        { j: 'J-15', v: 5.7 }, { j: 'J-10', v: 5.9 }, { j: 'J-5',  v: 6.1 }, { j: 'Auj.', v: 6.2 },
    ]);
};

exports.getHistoHygro = async (req, res) => {
    res.json([
        { j: 'J-30', v: 64 }, { j: 'J-25', v: 60 }, { j: 'J-20', v: 56 },
        { j: 'J-15', v: 52 }, { j: 'J-10', v: 48 }, { j: 'J-5',  v: 44 }, { j: 'Auj.', v: 42 },
    ]);
};

exports.createClimat = async (req, res) => {
    try {
        const { parcelle_id, date_mesure, temperature, humidite, pluviometrie, vitesse_vent } = req.body;
        const climat = await Climat.createClimat(parcelle_id, date_mesure, temperature, humidite, pluviometrie, vitesse_vent);
        res.status(201).json(climat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllClimat  = async (req, res) => { res.json(await Climat.getAllClimat()); };
exports.getClimatById = async (req, res) => { res.json(await Climat.getClimatById(req.params.id)); };

exports.updateClimat = async (req, res) => {
    const { temperature, humidite, pluviometrie, vitesse_vent } = req.body;
    res.json(await Climat.updateClimat(req.params.id, temperature, humidite, pluviometrie, vitesse_vent));
};

exports.deleteClimat = async (req, res) => {
    res.json({ message: 'Donnée climatique supprimée', climat: await Climat.deleteClimat(req.params.id) });
};
