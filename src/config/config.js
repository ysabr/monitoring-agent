// src/config/config.js
const dotenv = require('dotenv');
dotenv.config();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,

  agentName: process.env.AGENT_NAME || 'delib-ops-monitor',

  teamsWebhookUrl: process.env.TEAMS_WEBHOOK_URL || '',

  frontendUrl: process.env.FRONTEND_URL || '',
  backendUrl: process.env.BACKEND_URL || '',

  healthIntervalMs: Number(process.env.HEALTH_INTERVAL_MS) || 60 * 1000,

  gitlabWebhookSecret: process.env.GITLAB_WEBHOOK_SECRET || ''
};

// Warn about missing important config
if (!config.teamsWebhookUrl) {
  console.warn('⚠️ TEAMS_WEBHOOK_URL is not set. No messages will be sent to Teams.');
}
if (!config.frontendUrl) {
  console.warn('⚠️ FRONTEND_URL is not set. Frontend health checks are disabled.');
}
if (!config.backendUrl) {
  console.warn('⚠️ BACKEND_URL is not set. Backend health checks are disabled.');
}

module.exports = config;
