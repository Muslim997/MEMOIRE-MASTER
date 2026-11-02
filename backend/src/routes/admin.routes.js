const router = require('express').Router();
const adminController = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');

const isAdmin = [authMiddleware, roleMiddleware('ADMIN')];

router.get('/dashboard',          ...isAdmin, adminController.getDashboard);
router.get('/stats',              ...isAdmin, adminController.getStats);
router.get('/users',              ...isAdmin, adminController.getUsers);
router.post('/users',             ...isAdmin, adminController.createUser);
router.get('/users/:id',          ...isAdmin, adminController.getUserById);
router.put('/users/:id',          ...isAdmin, adminController.updateUser);
router.delete('/users/:id',       ...isAdmin, adminController.deleteUser);
router.get('/regles',             ...isAdmin, adminController.getRegles);
router.post('/regles',            ...isAdmin, adminController.createRegle);
router.put('/regles/:id',         ...isAdmin, adminController.updateRegle);
router.patch('/regles/:id/toggle',...isAdmin, adminController.toggleRegle);
router.get('/rapports',           ...isAdmin, adminController.getRapports);
router.post('/rapports/generer',  ...isAdmin, adminController.genererRapport);
router.get('/sante',              ...isAdmin, adminController.getSante);

module.exports = router;
