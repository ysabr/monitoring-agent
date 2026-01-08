// src/routes/events.js
const express = require('express');
const router = express.Router();

const { sendToTeams } = require('../services/teamsClient');
const { agentName } = require('../config/config');
const logger = require('../services/logger');

// POST /deploy-success
router.post('/deploy-success', async (req, res) => {
  logger.info('[Deploy] Success event received');
  const env = (req.body && req.body.env) || 'unknown env';

  const text =
    `✅ [${agentName}] Deploy succeeded\n` +
    `Environment: ${env}`;

  await sendToTeams(text);
  res.status(200).send('OK');
});

// POST /app-error
router.post('/app-error', async (req, res) => {
  logger.warn('[App Error] Event received');
  const { source, level, message, stack, env, context } = req.body || {};

  const shortContext =
    context && typeof context === 'object'
      ? JSON.stringify(context).slice(0, 400)
      : undefined;

  const text =
    '🔥 Application error detected\n' +
    `Agent: ${agentName}\n` +
    (env ? `Environment: ${env}\n` : '') +
    `Source: ${source || 'unknown'}\n` +
    `Level: ${level || 'error'}\n` +
    `Message: ${message || 'no message'}\n` +
    (shortContext ? `Context: ${shortContext}\n` : '') +
    (stack ? `Stack (truncated): ${String(stack).substring(0, 400)}...` : '');

  await sendToTeams(text);
  res.status(200).send('OK');
});

module.exports = router;
