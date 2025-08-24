# Server Entry Point Documentation

## Overview
Server.js adalah entry point utama aplikasi yang bertanggung jawab untuk memulai server Fastify dan mengelola lifecycle aplikasi secara keseluruhan.

## Dependencies
- `src/app.js` - Application builder
- `src/config/index.js` - Configuration

## Application Bootstrap Process

### 1. Module Imports
```javascript
const build = require('./src/app');
const config = require('./src/config');
```

### 2. Application Instance Creation
```javascript
const app = build({
  logger: {
    level: config.server.nodeEnv === 'development' ? 'debug' : 'info'
  }
});
```

### 3. Server Startup
```javascript
const start = async () => {
  try {
    await app.listen({
      port: config.server.port,
      host: '0.0.0.0'
    });
    app.log.info(`Server listening on port ${config.server.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
```

## Environment Configuration

### Development Mode
- Debug logging enabled
- Detailed error messages
- Hot reload friendly

### Production Mode
- Info logging level
- Minimal error exposure
- Optimized for performance

## Graceful Shutdown Handling

### Signal Handlers
```javascript
const shutdown = async () => {
  try {
    app.log.info('Shutting down gracefully...');
    await app.close();
    process.exit(0);
  } catch (err) {
    app.log.error('Error during shutdown:', err);
    process.exit(1);
  }
};

// Handle termination signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
```

### Process Events
- `SIGINT` - Interrupt signal (Ctrl+C)
- `SIGTERM` - Termination signal
- `uncaughtException` - Unhandled exceptions
- `unhandledRejection` - Unhandled promise rejections

## Error Handling

### Uncaught Exceptions
```javascript
process.on('uncaughtException', (err) => {
  app.log.fatal('Uncaught exception:', err);
  process.exit(1);
});
```

### Unhandled Rejections
```javascript
process.on('unhandledRejection', (err) => {
  app.log.fatal('Unhandled rejection:', err);
  process.exit(1);
});
```

## Startup Process

### 1. Configuration Loading
- Load environment variables
- Validate required configuration
- Set default values

### 2. Application Building
- Create Fastify instance
- Register plugins
- Register routes
- Configure middleware

### 3. Server Listening
- Bind to configured port
- Start listening for requests
- Log startup information

### 4. Health Check
- Verify database connection
- Verify external API connectivity
- Log system status

## Process Management

### Process Information
```javascript
app.log.info({
  pid: process.pid,
  platform: process.platform,
  nodeVersion: process.version,
  memoryUsage: process.memoryUsage()
});
```

### Resource Monitoring
- Memory usage tracking
- CPU usage monitoring
- File descriptor monitoring

## Cluster Support (Optional)
Untuk production deployment dengan clustering:

```javascript
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died`);
    cluster.fork(); // Restart worker
  });
} else {
  // Start server in worker
  start();
}
```

## Environment Variables

### Required Variables
- `QRIS_INTERCEPT_API_URL` - External API URL
- `QRIS_INTERCEPT_AUTH_URL` - Authentication URL
- `QRIS_INTERCEPT_API_TOKEN` - API token
- `QRIS_INTERCEPT_MID` - Merchant ID

### Optional Variables
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (default: development)
- `DB_PATH` - Database path (default: ./qris.db)

## Startup Validation

### Configuration Validation
```javascript
const validateConfig = () => {
  const required = [
    'QRIS_INTERCEPT_API_URL',
    'QRIS_INTERCEPT_AUTH_URL',
    'QRIS_INTERCEPT_API_TOKEN',
    'QRIS_INTERCEPT_MID'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};
```

### Directory Setup
```javascript
const setupDirectories = () => {
  const fs = require('fs');
  const path = require('path');
  
  // Ensure QR directory exists
  const qrDir = path.join(__dirname, 'QR');
  if (!fs.existsSync(qrDir)) {
    fs.mkdirSync(qrDir);
  }
};
```

## Logging Integration
Server entry point mengintegrasikan dengan sistem logging aplikasi:

### Startup Logging
```javascript
app.log.info('Starting QRIS Payment System');
app.log.info(`Environment: ${config.server.nodeEnv}`);
app.log.info(`Port: ${config.server.port}`);
```

### Shutdown Logging
```javascript
app.log.info('Server shutdown initiated');
app.log.info('All connections closed');
```

## Performance Considerations

### Startup Time
- Minimal operations during startup
- Async initialization where possible
- Parallel processing for independent tasks

### Memory Management
- Efficient garbage collection
- Memory leak prevention
- Resource cleanup on shutdown

## Security Considerations

### Process Isolation
- Run with minimal privileges
- Restrict file system access
- Secure environment variable handling

### Error Information
- Don't expose sensitive information in errors
- Sanitize error messages
- Log detailed errors internally only

## Monitoring and Observability

### Health Endpoint
Server menyediakan endpoint health check:
```
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-08-24T08:45:00.000Z",
  "uptime": 1234.56,
  "memory": {
    "rss": 123456789,
    "heapTotal": 987654321,
    "heapUsed": 456789123
  }
}
```

### Metrics Collection
```javascript
// Collect application metrics
const collectMetrics = () => {
  return {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  };
};
```

## Deployment Considerations

### Process Managers
Server bekerja dengan process managers seperti:
- PM2
- systemd
- Docker

### Container Deployment
Dockerfile example:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

### Cloud Deployment
- Environment variable configuration
- Health check configuration
- Resource limits configuration

## Testing Considerations

### Test Environment
Untuk testing, server dapat dikonfigurasi dengan:
- In-memory database
- Mock external APIs
- Different port allocation

### Test Startup
```javascript
// Untuk integration tests
const app = build({
  logger: false
});

beforeEach(async () => {
  await app.ready();
});

afterEach(async () => {
  await app.close();
});
```

## Extensibility
Server entry point dirancang untuk:
- Mudah dikonfigurasi
- Mendukung berbagai environment
- Integrasi dengan monitoring tools
- Skalabilitas dengan clustering