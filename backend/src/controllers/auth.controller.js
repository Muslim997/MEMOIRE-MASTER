const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/utilisateur.model');

exports.register = async (req, res) => {
    console.log(req.body);

    try {

        const {
            prenom,
            nom,
            telephone,
            region,
            email,
            motDePasse,
            role
        } = req.body;

        const existing = await User.findByEmail(email);

        if (existing) {
            return res.status(400).json({
                message: "Email déjà utilisé"
            });
        }

        const hash = await bcrypt.hash(motDePasse, 10);

        const user = await User.createUser(
            prenom,
            nom,
            email,
            telephone,
            region,
            hash,
            role
        );

        res.status(201).json({
            message: "Compte créé",
            user
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            message: err.message
        });
    }

};
exports.login = async (req, res) => {
    try {

        const {
            email,
            password,
            motDePasse,
            mot_de_passe
        } = req.body;

        const mdp = password || motDePasse || mot_de_passe;

        const user = await User.findByEmail(email);

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable'
            });
        }

        const match = await bcrypt.compare(
            mdp,
            user.mot_de_passe
        );

        if (!match) {
            return res.status(401).json({
                message: 'Mot de passe incorrect'
            });
        }

        const token = jwt.sign(
    {
        id: user.id,
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
);

        res.json({
            token,
            user
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};