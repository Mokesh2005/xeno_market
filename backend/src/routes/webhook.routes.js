const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhook.controller');

// Handle all webhooks at the root or specific paths
router.post('/', webhookController.handleWebhook);

module.exports = router;
