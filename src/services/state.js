const fs = require('fs');
const path = require('path');

const MAX_LOGS = Number(process.env.DASH_MAX_LOGS || 500);
const LOG_STORE_PATH =
  process.env.LOG_STORE_PATH || path.join(process.cwd(), 'data', 'logs.jsonl');

function ensureStoreDir() {
  const dir = path.dirname(LOG_STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const state = {
  startedAt: new Date().toISOString(),
  components: {
    Frontend: { status: 'unknown', lastCheckAt: null, lastOkAt: null, lastError: null, url: null },
    Backend: { status: 'unknown', lastCheckAt: null, lastOkAt: null, lastError: null, url: null },
  },
  logs: [],
};

function recordHealth({ name, url, ok, statusCode, error }) {
  const now = new Date().toISOString();
  if (!state.components[name]) {
    state.components[name] = { status: 'unknown', lastCheckAt: null, lastOkAt: null, lastError: null, url: null };
  }

  state.components[name].url = url || state.components[name].url || null;
  state.components[name].lastCheckAt = now;

  if (ok) {
    state.components[name].status = 'up';
    state.components[name].lastOkAt = now;
    state.components[name].lastError = null;
  } else {
    state.components[name].status = 'down';
    state.components[name].lastError = error || (statusCode ? `HTTP ${statusCode}` : 'unknown error');
  }
}

function recordLog(entry) {
  const e = { ...entry, ts: entry.ts || new Date().toISOString() };
  state.logs.push(e);
  if (state.logs.length > MAX_LOGS) state.logs.splice(0, state.logs.length - MAX_LOGS);

  try {
    ensureStoreDir();
    fs.appendFileSync(LOG_STORE_PATH, JSON.stringify(e) + '\n', 'utf8');
  } catch (_) {}
}

function getSummary() {
  return {
    startedAt: state.startedAt,
    now: new Date().toISOString(),
    components: state.components,
    logsCountInMemory: state.logs.length,
  };
}

function getLogs(limit = 200) {
  const n = Math.max(1, Math.min(parseInt(limit, 10) || 200, MAX_LOGS));
  return state.logs.slice(-n);
}

module.exports = { recordHealth, recordLog, getSummary, getLogs };
