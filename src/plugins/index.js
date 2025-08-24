const fp = require('fastify-plugin');

// Plugin untuk registrasi semua plugins
async function plugins(fastify, options) {
  // Register CORS plugin
  await fastify.register(require('@fastify/cors'), {
    origin: '*',
    allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  });

  // Register Helmet plugin for security
  await fastify.register(require('@fastify/helmet'));

  // Register database plugin
  await fastify.register(require('./database'));

  // Register logging plugin
  await fastify.register(require('./logging'));

  // Register polling plugin
  await fastify.register(require('./polling'));

  // Register QRIS expiry plugin
  await fastify.register(require('./qrisExpiry'));
}

module.exports = fp(plugins);