const express = require('express');
const router = express.Router();
const ingestionController = require('../controllers/ingestion.controller');

// Tenant Management
router.post('/tenants', ingestionController.createTenant);
router.get('/tenants', ingestionController.getAllTenants);

// Ingestion Trigger
router.post('/ingest', ingestionController.triggerSync);
router.post('/event', ingestionController.trackEvent);
router.get('/insights', ingestionController.getInsights);

module.exports = router;
