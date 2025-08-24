const fastify = require('fastify');
const config = require('./config');

async function buildApp(options = {}) {
  const app = fastify({
    logger: config.server.logger,
    ...options
  });

  // Register plugins
  await app.register(require('./plugins'));

  // Register routes
  await app.register(require('./routes'));

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    console.error('Unhandled Error:', error?.stack || error);
    
    const statusCode = error.statusCode || 500;
    const message = config.environment.nodeEnv === 'production' 
      ? 'Terjadi kesalahan pada server' 
      : (error.message || 'Internal Server Error');
    
    reply.code(statusCode).send({
      success: false,
      error: message
    });
  });

  return app;
}

module.exports = buildApp;