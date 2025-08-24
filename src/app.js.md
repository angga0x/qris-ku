# Application Builder Documentation

## Overview
Application Builder adalah file utama yang membangun aplikasi Fastify dengan mengintegrasikan semua plugins dan routes, serta mengkonfigurasi middleware dan error handling.

## Dependencies
- `fastify` - Web framework
- `src/plugins/index.js` - Plugin registration
- `src/routes/index.js` - Route registration
- `src/config/index.js` - Application configuration

## Application Setup

### Fastify Instance Creation
```javascript
const fastify = require('fastify')({
  logger: true,
  ignoreTrailingSlash: true,
  connectionTimeout: 60000
});
```

**Configuration Options:**
- `logger: true` - Enable built-in logging
- `ignoreTrailingSlash: true` - Ignore trailing slashes in routes
- `connectionTimeout: 60000` - 60 second connection timeout

### Plugin Registration
Aplikasi mendaftarkan semua plugins melalui plugins index:

```javascript
await fastify.register(require('./plugins'));
```

Ini mencakup:
- Logging plugin
- Database plugin
- Polling plugin
- QRIS Expiry plugin

### Route Registration
Aplikasi mendaftarkan semua routes melalui routes index:

```javascript
await fastify.register(require('./routes'));
```

Ini mencakup semua route modules dengan prefix yang sesuai.

## Middleware Configuration

### CORS Setup
```javascript
await fastify.register(require('@fastify/cors'), {
  origin: '*', // Untuk development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
});
```

### Rate Limiting
```javascript
await fastify.register(require('@fastify/rate-limit'), {
  max: 100,
  timeWindow: '1 minute'
});
```

### Static File Serving
```javascript
await fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, '../QR'),
  prefix: '/qr-images/',
  decorateReply: false
});
```

## Error Handling

### Global Error Handler
```javascript
fastify.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  
  // Joi validation errors
  if (error.validation) {
    return reply.status(400).send({
      success: false,
      error: 'Validation error',
      details: error.message
    });
  }
  
  // Database errors
  if (error.code && error.code.startsWith('SQLITE_')) {
    return reply.status(500).send({
      success: false,
      error: 'Database error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
  
  // Default error response
  reply.status(500).send({
    success: false,
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});
```

### Not Found Handler
```javascript
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    error: 'Route not found',
    path: request.raw.url
  });
});
```

## Lifecycle Hooks

### onReady Hook
```javascript
fastify.addHook('onReady', async () => {
  fastify.log.info('Application is ready');
  // Additional initialization logic
});
```

### onClose Hook
```javascript
fastify.addHook('onClose', async (instance) => {
  fastify.log.info('Application is shutting down');
  // Cleanup logic
});
```

## Decorator Extensions

### Utility Decorators
```javascript
// Response helper
fastify.decorateReply('success', function(data) {
  return this.send({
    success: true,
    data
  });
});

// Error helper
fastify.decorateReply('error', function(message, statusCode = 400) {
  return this.status(statusCode).send({
    success: false,
    error: message
  });
});
```

## Health Check Endpoint
```javascript
fastify.get('/health', async (request, reply) => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  };
});
```

## Server Startup

### Listen Configuration
```javascript
const start = async () => {
  try {
    await fastify.listen({
      port: config.server.port,
      host: '0.0.0.0'
    });
    fastify.log.info(`Server listening on port ${config.server.port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
```

### Graceful Shutdown
```javascript
const shutdown = async () => {
  try {
    await fastify.close();
    process.exit(0);
  } catch (err) {
    fastify.log.error('Error during shutdown:', err);
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
```

## Configuration Integration
Aplikasi menggunakan konfigurasi terpusat dari `src/config/index.js`:

```javascript
const config = require('./config');

// Server configuration
const port = config.server.port;

// Database configuration
const dbPath = config.database.dbPath;

// QRIS configuration
const feePercentage = config.qris.feePercentage;
const expiryMinutes = config.qris.expiryMinutes;
```

## Plugin Decorator Access
Setelah registrasi, aplikasi dapat mengakses plugin decorators:

```javascript
// Database service
const db = fastify.db;

// Polling service
const pollingService = fastify.pollingService;

// QRIS Expiry service
const qrisExpiryService = fastify.qrisExpiryService;
```

## Route Integration
Semua routes terdaftar dengan prefix yang sesuai:

- `/api/*` - QRIS generation dan transaksi
- `/api/polling/*` - Polling management
- `/api/qris-expiry/*` - Expiry management
- `/qr-images/*` - Static QR image serving

## Security Configuration

### Helmet Integration
```javascript
await fastify.register(require('@fastify/helmet'), {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"]
    }
  }
});
```

### Request Validation
```javascript
// Body limit untuk mencegah DoS
fastify.get('/', { 
  config: { 
    bodyLimit: 1048576 // 1MB
  } 
});
```

## Performance Optimizations

### Response Serialization
```javascript
// Custom JSON serializer untuk performance
fastify.setReplySerializer((payload, statusCode) => {
  return JSON.stringify(payload);
});
```

### Compression
```javascript
await fastify.register(require('@fastify/compress'), {
  global: true
});
```

## Testing Considerations
Untuk testing aplikasi:

### Test Server Setup
```javascript
const build = require('./app');

const app = build({
  logger: false // Disable logging for tests
});

// Test hooks
beforeEach(async () => {
  // Setup test data
});

afterEach(async () => {
  // Cleanup test data
});
```

### Mock Configuration
```javascript
// Untuk testing dengan konfigurasi berbeda
const app = build({
  config: {
    server: { port: 0 }, // Random port
    database: { dbPath: ':memory:' } // In-memory database
  }
});
```

## Extensibility
Untuk menambahkan fitur baru:

1. Tambahkan plugin jika diperlukan
2. Tambahkan route module
3. Update plugins index jika ada dependencies baru
4. Update routes index untuk registrasi
5. Tambahkan konfigurasi jika diperlukan