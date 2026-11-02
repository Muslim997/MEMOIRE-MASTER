const router = require('express').Router();
const climatController = require('../controllers/climat.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.get('/current',                      authMiddleware, climatController.getCurrent);
router.get('/forecast',                     authMiddleware, climatController.getForecast);
router.get('/etp',                          authMiddleware, climatController.getETP);
router.get('/hygro-sol/:id',               authMiddleware, climatController.getHygroSol);
router.get('/stress-hydrique/:id',         authMiddleware, climatController.getStressHydrique);
router.get('/plan-irrigation/:id',         authMiddleware, climatController.getPlanIrrigation);
router.get('/historique/temperature',      authMiddleware, climatController.getHistoTemp);
router.get('/historique/etp',              authMiddleware, climatController.getHistoETP);
router.get('/historique/hygro-sol/:id',    authMiddleware, climatController.getHistoHygro);
router.get('/',                            authMiddleware, climatController.getAllClimat);
router.post('/',                           authMiddleware, climatController.createClimat);
router.get('/:id',                         authMiddleware, climatController.getClimatById);
router.put('/:id',                         authMiddleware, climatController.updateClimat);
router.delete('/:id',                      authMiddleware, climatController.deleteClimat);

module.exports = router;
