const express = require('express');
const router = express.Router();

const logger = require('../services/logger');
const { sendToTeams } = require('../services/teamsClient');
const { agentName } = require('../config/config');
const { recordLog } = require('../services/state');

const VALID_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'];

const ESCALATE_LEVELS =
  (process.env.LOG_ESCALATE_LEVELS &&
    process.env.LOG_ESCALATE_LEVELS.split(',').map((l) => l.trim()).filter(Boolean)) ||
  ['error', 'fatal'];

router.post('/', async (req, res) => {
  const body = req.body || {};
  const source = body.source || 'unknown';
  const level = (body.level || 'info').toString().toLowerCase();
  const message = body.message || '';
  const context = body.context || {};
  const env = body.env;
  const timestamp = body.timestamp;

  if (!VALID_LEVELS.includes(level)) {
    return res.status(400).json({ error: 'Invalid level', valid: VALID_LEVELS });
  }

  const entry = {
    agent: agentName,
    source,
    level,
    message,
    context,
    env,
    ts: timestamp || new Date().toISOString(),
  };

  recordLog(entry);

  // always log at least as info (avoid crashing if logger lacks method)
  try {
    if (logger && typeof logger[level] === 'function') logger[level](entry, '[Log] received');
    else if (logger && typeof logger.info === 'function') logger.info(entry, '[Log] received');
  } catch (_) {}

  if (ESCALATE_LEVELS.includes(level)) {
    try {
      await sendToTeams(`[${agentName}] ${level.toUpperCase()} from ${source}: ${message}`);
    } catch (e) {
      try {
        if (logger && typeof logger.warn === 'function') logger.warn({ err: e }, 'Teams send failed');
      } catch (_) {}
    }
  }

  return res.json({ ok: true });
});

module.exports = router;
