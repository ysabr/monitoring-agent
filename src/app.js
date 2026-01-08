const express = require('express');
const cors = require('cors');

const gitlabRoutes = require('./routes/gitlab');
const eventsRoutes = require('./routes/events');
const healthRoutes = require('./routes/health');
const logsRoutes = require('./routes/logs');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-dashboard-token'],
}));

app.use(express.json());

// existing routes
app.use(gitlabRoutes);
app.use(eventsRoutes);
app.use(healthRoutes);

// new routes
app.use('/logs', logsRoutes);
app.use('/dashboard', dashboardRoutes);

module.exports = app;
