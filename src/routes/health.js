// src/routes/health.js
const express = require('express');
const router = express.Router();
const { agentName } = require('../config/config');

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'monitor-ok',
    agent: agentName,
    time: new Date().toISOString()
  });
});

module.exports = router;
