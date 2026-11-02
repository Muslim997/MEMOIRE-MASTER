const router = require('express').Router();

const aiController = require('../controllers/ai.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/recommandations/:id',      authMiddleware, aiController.getRecommandations);
router.get('/irrigation/besoin/:id',    authMiddleware, aiController.getBesoinIrrigation);
router.get('/prevision/rendement/:id',  authMiddleware, aiController.getPrevisionRendement);
router.get('/prevision/semis-optimal/:id', authMiddleware, aiController.getSemisOptimal);
router.get('/clustering/profil-zone',   authMiddleware, aiController.getProfilZone);

module.exports = router;