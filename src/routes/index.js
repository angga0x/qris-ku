async function routes(fastify, options) {
  // Register QRIS routes
  await fastify.register(require('./qris'));
  
  // Register transaction routes
  await fastify.register(require('./transactions'));
  
  // Register polling routes
  await fastify.register(require('./polling'));
  
  // Register QR image routes
  await fastify.register(require('./qrImage'));
  
  // Register QRIS expiry routes
  await fastify.register(require('./qrisExpiry'));
}

module.exports = routes;