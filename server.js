require('dotenv').config();
//update
const app = require('./src/app');
const logger = require('./src/services/logger');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  try {
    if (logger && typeof logger.info === 'function') logger.info(`Monitoring agent running on port ${PORT}`);
    else console.log(`Monitoring agent running on port ${PORT}`);
  } catch (_) {}
});

// ---- Start health monitors ----
function startMonitor(mod, key) {
  if (!mod) return;
  const candidate = key ? mod[key] : mod;

  // common patterns
  if (candidate && typeof candidate.start === 'function') return candidate.start();
  if (candidate && typeof candidate === 'function') return candidate();

  // fallback if module exports an object
  if (mod.frontendMonitor && typeof mod.frontendMonitor.start === 'function') return mod.frontendMonitor.start();
  if (mod.backendMonitor && typeof mod.backendMonitor.start === 'function') return mod.backendMonitor.start();
  if (mod.frontendMonitor && typeof mod.frontendMonitor === 'function') return mod.frontendMonitor();
  if (mod.backendMonitor && typeof mod.backendMonitor === 'function') return mod.backendMonitor();
}

try {
  const fm = require('./src/monitors/frontendMonitor');
  const bm = require('./src/monitors/backendMonitor');

  startMonitor(fm, 'frontendMonitor');
  startMonitor(bm, 'backendMonitor');

  try {
    if (logger && typeof logger.info === 'function') logger.info('Health monitors started');
  } catch (_) {}
} catch (e) {
  try {
    if (logger && typeof logger.error === 'function') logger.error(e, 'Failed to start monitors');
    else console.error('Failed to start monitors', e);
  } catch (_) {}
}
