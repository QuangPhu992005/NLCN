const express = require('express');
const { verifyToken, authorizeRoles } = require('../middlewares/auth.middleware');
const controller = require('../controllers/admin.controller');

const router = express.Router();
router.use(verifyToken, authorizeRoles('admin'));
router.get('/summary', controller.getSummary);
router.get('/programs', controller.listPrograms);
router.post('/programs', controller.createProgram);
router.put('/programs/:programCode', controller.updateProgram);
router.put('/programs/:programCode/admission', controller.upsertAdmission);
router.get('/majors', controller.listMajors);
router.put('/majors/:majorId', controller.updateMajor);
router.patch('/majors/:majorId/status', controller.setMajorStatus);
router.get('/users', controller.listUsers);
router.patch('/users/:userId/status', controller.setUserStatus);

module.exports = router;
