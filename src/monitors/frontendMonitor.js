// src/monitors/frontendMonitor.js
const { createHealthMonitor } = require('../services/healthMonitor');
const { frontendUrl, healthIntervalMs } = require('../config/config');

const frontendMonitor = createHealthMonitor({
  name: 'Frontend',
  url: frontendUrl,
  intervalMs: healthIntervalMs
});

module.exports = { frontendMonitor };
