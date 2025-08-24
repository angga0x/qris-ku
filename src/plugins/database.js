const fp = require('fastify-plugin');
const DatabaseService = require('../database/databaseService');

async function databasePlugin(fastify, options) {
  const database = new DatabaseService();
  
  // Connect to database
  await database.connect();
  
  // Decorate fastify instance with database connection
  fastify.decorate('db', database.getConnection());
  
  // Add hook to close database connection when server closes
  fastify.addHook('onClose', async (instance, done) => {
    await database.close();
    done();
  });
}

module.exports = fp(databasePlugin);