const pool = require('../config/db');
const bcrypt = require('bcrypt');

const createUser = async (prenom, nom, email, telephone, region, motDePasse, role) => {
    const result = await pool.query(
        `INSERT INTO utilisateur (prenom, nom, email, telephone, region, mot_de_passe, role)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, prenom, nom, email, telephone, region, role, created_at`,
        [prenom, nom, email, telephone, region, motDePasse, role]
    );
    return result.rows[0];
};

const findByEmail = async (email) => {
    const result = await pool.query('SELECT * FROM utilisateur WHERE email = $1', [email]);
    return result.rows[0];
};

const findAll = async ({ search, page = 1, limit = 20 } = {}) => {
    const offset = (page - 1) * limit;
    let query = `SELECT id, prenom, nom, email, telephone, region, role, created_at FROM utilisateur`;
    const params = [];
    if (search) {
        params.push(`%${search}%`);
        query += ` WHERE prenom ILIKE $1 OR nom ILIKE $1 OR email ILIKE $1`;
    }
    query += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
    const result = await pool.query(query, params);
    return result.rows;
};

const countAll = async (search) => {
    let query = `SELECT COUNT(*) FROM utilisateur`;
    const params = [];
    if (search) { params.push(`%${search}%`); query += ` WHERE prenom ILIKE $1 OR nom ILIKE $1 OR email ILIKE $1`; }
    const result = await pool.query(query, params);
    return parseInt(result.rows[0].count);
};

const findById = async (id) => {
    const result = await pool.query(
        'SELECT id, prenom, nom, email, telephone, region, role, created_at FROM utilisateur WHERE id = $1', [id]
    );
    return result.rows[0];
};

const updateUser = async (id, { prenom, nom, email, telephone, region, role }) => {
    const result = await pool.query(
        `UPDATE utilisateur SET prenom=$1, nom=$2, email=$3, telephone=$4, region=$5, role=$6
         WHERE id=$7 RETURNING id, prenom, nom, email, telephone, region, role, created_at`,
        [prenom, nom, email, telephone, region, role, id]
    );
    return result.rows[0];
};

const deleteUser = async (id) => {
    await pool.query('DELETE FROM utilisateur WHERE id = $1', [id]);
};

const getStats = async () => {
    const total     = await pool.query('SELECT COUNT(*) FROM utilisateur');
    const prodCount = await pool.query("SELECT COUNT(*) FROM utilisateur WHERE role = 'PRODUCTEUR'");
    return {
        users:       parseInt(total.rows[0].count),
        producteurs: parseInt(prodCount.rows[0].count),
        parcelles:   0,
        recos:       0,
        alertes:     0,
    };
};

module.exports = { createUser, findByEmail, findAll, countAll, findById, updateUser, deleteUser, getStats };
