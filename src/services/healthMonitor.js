const axios = require('axios');
const { sendToTeams } = require('./teamsClient');
const logger = require('./logger');
const { recordHealth } = require('./state');

function createHealthMonitor({ name, url, intervalMs }) {
  let status = 'up';

  async function checkOnce() {
    if (!url) {
      logger.warn({ name }, '[Health] No URL configured; skipping checks.');
      return;
    }

    try {
      const res = await axios.get(url, { timeout: 5000 });
      const ok = res.status >= 200 && res.status < 400;

      recordHealth({ name, url, ok, statusCode: res.status });

      if (ok) {
        logger.debug({ name, statusCode: res.status }, '[Health] OK');
        if (status === 'down') {
          status = 'up';
          await sendToTeams(`✅ ${name} back UP: ${url}`);
        }
      } else {
        logger.warn({ name, statusCode: res.status }, '[Health] non-OK status');
        if (status !== 'down') {
          status = 'down';
          await sendToTeams(`🚨 ${name} DOWN\nURL: ${url}\nStatus: ${res.status}`);
        }
      }
    } catch (err) {
      recordHealth({ name, url, ok: false, error: err.message });

      logger.error({ name, err: err.message }, '[Health] Error when calling health URL');
      if (status !== 'down') {
        status = 'down';
        await sendToTeams(`🚨 ${name} seems DOWN\nURL: ${url}\nError: ${err.message}`);
      }
    }
  }

  function start() {
    if (!url) {
      logger.warn({ name }, '[Health] Checks disabled; no URL configured for monitor.');
      return null;
    }

    logger.info({ name, url, intervalMs }, '[Health] Checks enabled for component');
    checkOnce().catch((err) =>
      logger.error({ name, err: err.message }, '[Health] Initial check failed')
    );
    return setInterval(checkOnce, intervalMs);
  }

  return { start, checkOnce };
}

module.exports = { createHealthMonitor };
