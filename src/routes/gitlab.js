// src/routes/gitlab.js
const express = require('express');
const router = express.Router();

const { sendToTeams } = require('../services/teamsClient');
const { gitlabWebhookSecret, agentName } = require('../config/config');
const logger = require('../services/logger');

router.post('/gitlab-webhook', (req, res) => {
  logger.info('[GitLab] Received webhook');

  if (gitlabWebhookSecret) {
    const token = req.header('x-gitlab-token');
    if (!token || token !== gitlabWebhookSecret) {
      logger.warn('[GitLab] Invalid webhook token');
      return res.status(401).send('Invalid token');
    }
  }

  const data = req.body || {};
  const firstCommit =
    data.commits && data.commits[0] ? data.commits[0] : null;

  const author =
    data.user_name ||
    (firstCommit && firstCommit.author && firstCommit.author.name) ||
    'Unknown';

  const message =
    (firstCommit && firstCommit.message) || 'No commit message';

  const url =
    (firstCommit && firstCommit.url) ||
    (data.project && data.project.web_url) ||
    '';

  const projectName =
    (data.project && data.project.name) || 'Unknown project';

  const branch = data.ref
    ? data.ref.replace('refs/heads/', '')
    : 'unknown branch';

  const text =
    `📌 [${agentName}] New commit in GitLab\n` +
    `Project: ${projectName}\n` +
    `Branch: ${branch}\n` +
    `Author: ${author}\n` +
    `Message: ${message}\n` +
    (url ? `Link: ${url}` : '');

  sendToTeams(text);
  res.status(200).send('OK');
});

module.exports = router;
