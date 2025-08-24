# Configuration Documentation

## Overview
Konfigurasi sistem terpusat yang mengelola semua pengaturan aplikasi melalui environment variables dengan default values.

## Configuration Structure

### Server Configuration
```javascript
{
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development'
}
```

### Database Configuration
```javascript
{
  dbPath: process.env.DB_PATH || './qris.db'
}
```

### QRIS Configuration
```javascript
{
  feePercentage: parseFloat(process.env.QRIS_FEE_PERCENTAGE) || 0.007,
  expiryMinutes: parseInt(process.env.QRIS_EXPIRY_MINUTES) || 15,
  cleanupIntervalMinutes: parseInt(process.env.QRIS_CLEANUP_INTERVAL_MINUTES) || 60
}
```

### External API Configuration
```javascript
{
  intercept: {
    apiUrl: process.env.QRIS_INTERCEPT_API_URL,
    authUrl: process.env.QRIS_INTERCEPT_AUTH_URL,
    apiToken: process.env.QRIS_INTERCEPT_API_TOKEN,
    mid: process.env.QRIS_INTERCEPT_MID,
    email: process.env.QRIS_INTERCEPT_EMAIL,
    clientId: process.env.QRIS_INTERCEPT_CLIENT_ID,
    clientSecret: process.env.QRIS_INTERCEPT_CLIENT_SECRET
  }
}
```

### Polling Configuration
```javascript
{
  enabled: process.env.POLLING_ENABLED === 'true',
  interval: parseInt(process.env.POLLING_INTERVAL) || 5000,
  maxRetries: parseInt(process.env.POLLING_MAX_RETRIES) || 3,
  retryDelay: parseInt(process.env.POLLING_RETRY_DELAY) || 2000
}
```

## Environment Variables

### Required Variables
Berikut variabel yang harus diatur:

| Variable | Description |
|----------|-------------|
| `QRIS_INTERCEPT_API_URL` | Base URL API eksternal |
| `QRIS_INTERCEPT_AUTH_URL` | URL autentikasi |
| `QRIS_INTERCEPT_API_TOKEN` | Bearer token untuk API |
| `QRIS_INTERCEPT_MID` | Merchant ID |

### Optional Variables
Variabel berikut memiliki default values:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port server |
| `NODE_ENV` | `development` | Environment mode |
| `DB_PATH` | `./qris.db` | Path file database |
| `QRIS_FEE_PERCENTAGE` | `0.007` | Fee percentage (0.7%) |
| `QRIS_EXPIRY_MINUTES` | `15` | Default expiry time (menit) |
| `QRIS_CLEANUP_INTERVAL_MINUTES` | `60` | Cleanup interval (menit) |
| `POLLING_ENABLED` | `true` | Enable/disable polling |
| `POLLING_INTERVAL` | `5000` | Polling interval (ms) |
| `POLLING_MAX_RETRIES` | `3` | Max retry attempts |
| `POLLING_RETRY_DELAY` | `2000` | Retry delay (ms) |

## Validation
Konfigurasi melakukan validasi terhadap variabel wajib:

1. Memeriksa keberadaan variabel required
2. Memvalidasi format URL
3. Memvalidasi tipe data numerik
4. Memvalidasi range nilai yang sesuai

## Usage
Konfigurasi diimpor di seluruh aplikasi:

```javascript
const config = require('./src/config');

// Mengakses konfigurasi
console.log(config.server.port);
console.log(config.qris.feePercentage);
```

## Security
- Token dan credential tidak di-log
- Environment variables tidak di-expose ke client
- Konfigurasi sensitif dijaga kerahasiaannya

## Extensibility
Konfigurasi dirancang untuk mudah dikembangkan:
- Penambahan section baru tanpa merusak struktur
- Default values yang aman
- Validasi yang fleksibel