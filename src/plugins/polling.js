const fp = require('fastify-plugin');
const PollingService = require('../services/pollingService');

async function pollingPlugin(fastify, options) {
  // Initialize polling service with database connection
  const pollingService = new PollingService(fastify.db);
  
  // Decorate fastify instance with polling service
  fastify.decorate('pollingService', pollingService);
  
  // Start polling service when server is ready
  fastify.addHook('onReady', async () => {
    console.log('Starting polling service...');
    pollingService.start();
  });
  
  // Stop polling service when server closes
  fastify.addHook('onClose', async (instance, done) => {
    console.log('Stopping polling service...');
    pollingService.stop();
    done();
  });
}

module.exports = fp(pollingPlugin);