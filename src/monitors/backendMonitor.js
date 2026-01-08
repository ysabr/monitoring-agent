// src/monitors/backendMonitor.js
const { createHealthMonitor } = require('../services/healthMonitor');
const { backendUrl, healthIntervalMs } = require('../config/config');

const backendMonitor = createHealthMonitor({
  name: 'Backend',
  url: backendUrl,
  intervalMs: healthIntervalMs
});

module.exports = { backendMonitor };
