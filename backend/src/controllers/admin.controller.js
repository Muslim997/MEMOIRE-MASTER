const bcrypt = require('bcrypt');
const User = require('../models/utilisateur.model');

exports.getDashboard = async (req, res) => {
    try {
        const stats = await User.getStats();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const stats = await User.getStats();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const { search, page, limit } = req.query;
        const users = await User.findAll({ search, page, limit });
        const total = await User.countAll(search);
        res.json({ users, total });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { prenom, nom, email, telephone, region, role, motDePasse } = req.body;
        const existing = await User.findByEmail(email);
        if (existing) return res.status(400).json({ message: 'Email déjà utilisé' });
        const hash = await bcrypt.hash(motDePasse, 10);
        const user = await User.createUser(prenom, nom, email, telephone, region, hash, role?.toUpperCase() || 'PRODUCTEUR');
        res.status(201).json({ message: 'Utilisateur créé', user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await User.updateUser(req.params.id, req.body);
        if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
        res.json({ message: 'Utilisateur mis à jour', user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        await User.deleteUser(req.params.id);
        res.json({ message: 'Utilisateur supprimé' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getRegles = async (req, res) => {
    res.json([
        { id: 'R01', nom: 'Alerte stress hydrique',     cond: 'hygro_sol < 45%',              action: 'Recommandation irrigation + alerte MOYENNE', priorite: 'haute',   actif: true,  declenchements: 47 },
        { id: 'R02', nom: 'Reporter pulvérisation',      cond: 'temp_max > 38',                action: 'Recommandation report traitement + alerte HAUTE', priorite: 'haute', actif: true,  declenchements: 12 },
        { id: 'R03', nom: 'Adapter irrigation canicule', cond: 'temp_max > 38 AND etp > 7',    action: 'Réduire dose + horaire matinal',             priorite: 'haute',   actif: true,  declenchements: 8  },
        { id: 'R04', nom: 'Semis oignon optimal',        cond: 'date IN [15mai,15jun]',         action: 'Recommandation début semis + variété',       priorite: 'normale', actif: true,  declenchements: 89 },
        { id: 'R05', nom: 'Récolte optimale',            cond: 'jours_cycle >= 90 AND vent < 20', action: 'Recommandation planification récolte',     priorite: 'normale', actif: false, declenchements: 0  },
    ]);
};

exports.createRegle = async (req, res) => {
    res.status(201).json({ message: 'Règle créée', regle: { id: `R0${Date.now()}`, ...req.body, actif: true, declenchements: 0 } });
};

exports.updateRegle = async (req, res) => {
    res.json({ message: 'Règle mise à jour', regle: { id: req.params.id, ...req.body } });
};

exports.toggleRegle = async (req, res) => {
    res.json({ message: 'Statut règle modifié', id: req.params.id });
};

exports.getRapports = async (req, res) => {
    res.json([
        { id: 1, titre: 'Rapport mensuel producteurs — Thiès', periode: 'Mars 2025', date: '01 Avr. 2025', format: 'PDF' },
        { id: 2, titre: 'Performance modèles IA — Q1 2025',    periode: 'Jan–Mar 2025', date: '01 Avr. 2025', format: 'CSV' },
        { id: 3, titre: 'Analyse stress hydrique',             periode: 'Nov 2024–Mar 2025', date: '15 Mar. 2025', format: 'PDF' },
    ]);
};

exports.genererRapport = async (req, res) => {
    res.status(201).json({ message: 'Rapport généré', rapport: { id: Date.now(), ...req.body, date: new Date().toLocaleDateString('fr-FR') } });
};

exports.getSante = async (req, res) => {
    res.json([
        { name: '🌐 API OpenWeatherMap',      status: 'ok',   pct: 100 },
        { name: '🧠 Module IA (Python/Flask)', status: 'ok',   pct: 98  },
        { name: '🗄️ Base PostgreSQL',          status: 'ok',   pct: 100 },
        { name: '📡 Service notifications',    status: 'ok',   pct: 95  },
        { name: '⏱ Planificateur CRON',        status: 'warn', pct: 80  },
    ]);
};
