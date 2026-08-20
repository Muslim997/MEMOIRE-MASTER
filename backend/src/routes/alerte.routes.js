const router = require('express').Router();

const alerteController = require('../controllers/alerte.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.get(
    '/actives',
    authMiddleware,
    alerteController.getActives
);

router.get(
    '/',
    authMiddleware,
    alerteController.getToutes
);

module.exports = router;