const express = require('express');
const router = express.Router();

const { getSummary, getLogs } = require('../services/state');
const { agentName } = require('../config/config');

function auth(req, res, next) {
  const token = process.env.DASHBOARD_TOKEN;
  if (!token) return next();
  const got = req.header('x-dashboard-token');
  if (got && got === token) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}

router.get('/summary', auth, (req, res) => {
  res.json({ agent: agentName, ...getSummary() });
});

router.get('/logs', auth, (req, res) => {
  const limit = req.query.limit || 200;
  res.json({ agent: agentName, logs: getLogs(limit) });
});

module.exports = router;
