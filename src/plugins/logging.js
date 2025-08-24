const fp = require('fastify-plugin');

async function loggingPlugin(fastify, options) {
  // Preflight fast-exit (OPTIONS)
  fastify.addHook('preHandler', async (request, reply) => {
    if (request.method === 'OPTIONS') {
      reply.code(200).send({});
      return;
    }
  });

  // Logging sederhana
  fastify.addHook('preHandler', async (request, reply) => {
    console.log(`${new Date().toISOString()} - ${request.method} ${request.url}`);
  });
}

module.exports = fp(loggingPlugin);