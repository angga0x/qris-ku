const fp = require('fastify-plugin');
const QrisExpiryService = require('../services/qrisExpiryService');

async function qrisExpiryPlugin(fastify, options) {
  // Initialize QRIS expiry service with database connection
  const qrisExpiryService = new QrisExpiryService(fastify.db);
  
  // Decorate fastify instance with expiry service
  fastify.decorate('qrisExpiryService', qrisExpiryService);
  
  // Start automatic cleanup when server is ready
  fastify.addHook('onReady', async () => {
    console.log('Starting QRIS expiry automatic cleanup...');
    qrisExpiryService.startAutomaticCleanup();
  });
  
  // Stop automatic cleanup when server closes
  fastify.addHook('onClose', async (instance, done) => {
    console.log('Stopping QRIS expiry automatic cleanup...');
    qrisExpiryService.stopAutomaticCleanup();
    done();
  });
}

module.exports = fp(qrisExpiryPlugin);