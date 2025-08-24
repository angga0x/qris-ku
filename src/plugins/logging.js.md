# Logging Plugin Documentation

## Overview
Logging Plugin adalah Fastify plugin yang mengelola logging request dan error di seluruh aplikasi, termasuk integrasi dengan Fastify lifecycle dan konfigurasi berdasarkan environment.

## Features
- Request logging dengan informasi detail
- Error logging dengan stack trace
- Integrasi dengan Fastify lifecycle
- Konfigurasi berdasarkan environment
- Structured logging format

## Dependencies
- Fastify built-in logging capabilities
- `src/config/index.js` - Logging configuration

## Plugin Registration
Plugin didaftarkan di `src/plugins/index.js`:

```javascript
await fastify.register(require('./logging'));
```

## Configuration
Menggunakan konfigurasi dari `src/config/index.js`:
- `server.nodeEnv` - Environment untuk menentukan level logging

## Lifecycle Management

### onRequest Hook
- Log informasi request masuk
- Capture timestamp untuk response time calculation

###.onResponse Hook
- Log response information
- Calculate dan log response time
- Log status code dan route yang diakses

### onError Hook
- Log error details
- Capture stack trace
- Log error context (route, method, etc.)

## Log Format

### Request Log
```
[timestamp] INFO: Incoming request - method: POST, url: /api/generate-qris, ip: 127.0.0.1
```

### Response Log
```
[timestamp] INFO: Request completed - method: POST, url: /api/generate-qris, statusCode: 200, responseTime: 45ms
```

### Error Log
```
[timestamp] ERROR: Request failed - method: POST, url: /api/generate-qris, error: Validation error
Stack trace: ...
```

## Methods

### logRequest(request)
Log informasi request dengan format terstruktur.

### logResponse(request, reply)
Log informasi response dengan response time calculation.

### logError(error, request)
Log error dengan context dan stack trace.

## Fastify Integration
Plugin menggunakan Fastify logger built-in:

```javascript
// Di route handler
request.log.info('Processing QRIS generation');
request.log.error('Failed to generate QRIS', error);
```

## Log Levels
Berikut level logging yang digunakan:

### Development Environment
- `debug`, `info`, `warn`, `error` - Semua level ditampilkan

### Production Environment
- `info`, `warn`, `error` - Hanya level penting ditampilkan

## Log Data

### Request Information
- HTTP method
- Request URL
- Client IP address
- User agent
- Request headers (filtered)
- Request body (filtered for sensitive data)

### Response Information
- Status code
- Response time
- Response size
- Response headers (filtered)

### Error Information
- Error message
- Stack trace
- Error code
- Route context
- Request information

## Security Considerations
- Filtering sensitive data dari logs
- Tidak mengekspos token atau credential
- Rate limiting untuk mencegah log flooding
- Log rotation untuk mencegah disk full

## Performance Considerations
- Async logging untuk tidak memblokir request
- Efficient log formatting
- Minimal overhead untuk setiap request
- Log buffering untuk I/O efficiency

## Integration with Other Plugins
- Digunakan oleh semua plugin dan service lain untuk logging
- Bekerja sama dengan database plugin untuk log database errors
- Bergantung pada config plugin untuk konfigurasi environment

## Log Storage
Logs disimpan sebagai berikut:

### Console Output
- Development: stdout dengan pretty formatting
- Production: stdout dengan JSON formatting untuk log aggregation

### File Storage (Opsional)
Dapat dikonfigurasi untuk menyimpan logs ke file:
- Daily rotation
- Size-based rotation
- Compression untuk old logs

## Troubleshooting
Plugin membantu troubleshooting dengan:

### Request Tracking
- Unique request ID untuk tracing
- Correlation ID untuk menghubungkan request
- Detailed timing information

### Error Analysis
- Structured error reporting
- Context preservation
- Stack trace capture

### Performance Monitoring
- Response time logging
- Route performance comparison
- Bottleneck identification