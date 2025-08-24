const buildApp = require('./src/app');
const config = require('./src/config');

const start = async () => {
  try {
    const app = await buildApp();
    
    await app.listen({ 
      port: config.server.port, 
      host: config.server.host 
    });
    
    console.log(`Server berjalan di http://localhost:${config.server.port}`);
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
};

start();
