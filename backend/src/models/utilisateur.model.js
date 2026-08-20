const pool = require('../config/db');

const createUser = async (
    prenom,
    nom,
    email,
    telephone,
    region,
    motDePasse,
    role
) => {

    const result = await pool.query(
        `
        INSERT INTO utilisateur
        (prenom, nom, email, telephone, region, mot_de_passe, role)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        RETURNING *;
        `,
        [
            prenom,
            nom,
            email,
            telephone,
            region,
            motDePasse,
            role
        ]
    );

    return result.rows[0];
};

const findByEmail = async (email) => {

    const result = await pool.query(
        "SELECT * FROM utilisateur WHERE email = $1",
        [email]
    );

    return result.rows[0];
};

module.exports = {
    createUser,
    findByEmail
};