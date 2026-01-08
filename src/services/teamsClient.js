// src/services/teamsClient.js
const axios = require('axios');
const { teamsWebhookUrl } = require('../config/config');
const logger = require('./logger');

async function sendToTeams(text) {
  if (!teamsWebhookUrl) {
    logger.error('[Teams] No TEAMS_WEBHOOK_URL configured; message not sent.');
    return;
  }

  try {
    await axios.post(teamsWebhookUrl, { text });
    logger.info(
      {
        preview: text.replace(/\\s+/g, ' ').slice(0, 120)
      },
      '[Teams] Message sent'
    );
  } catch (err) {
    logger.error(
      {
        error: err.response ? err.response.data : err.message
      },
      '[Teams] Error sending message'
    );
  }
}

module.exports = { sendToTeams };
