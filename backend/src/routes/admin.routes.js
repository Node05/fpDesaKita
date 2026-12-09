const express = require('express');
const {
  getExecutiveDashboard,
  getSieDrilldown,
  logSieExport,
} = require('../controllers/admin.controller');
const { generateAiExecutiveBriefing } = require('../controllers/adminAi.controller');
const { authenticateToken, authorizeRoles } = require('../middlewares/auth.middleware');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticateToken, authorizeRoles(ROLES.ADMIN));

router.get('/sie', getExecutiveDashboard);
router.get('/sie/drilldown', getSieDrilldown);
router.post('/sie/export-log', logSieExport);
router.post('/sie/ai-briefing', generateAiExecutiveBriefing);

module.exports = router;
