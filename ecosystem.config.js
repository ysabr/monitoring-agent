// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'delib-ops-monitor',
      script: './server.js',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
