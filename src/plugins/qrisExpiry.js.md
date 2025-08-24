# QRIS Expiry Plugin Documentation

## Overview
QRIS Expiry Plugin adalah Fastify plugin yang mengelola lifecycle expiry system, termasuk inisialisasi scheduler dan cleanup otomatis.

## Features
- Inisialisasi expiry service saat aplikasi start
- Manajemen scheduler cleanup otomatis
- Integrasi dengan Fastify lifecycle
- Graceful shutdown

## Dependencies
- `src/services/qrisExpiryService.js` - Expiry service
- `src/config/index.js` - Konfigurasi sistem

## Plugin Registration
Plugin didaftarkan di `src/plugins/index.js`:

```javascript
await fastify.register(require('./qrisExpiry'));
```

## Lifecycle Management

### onReady Hook
- Memulai scheduler cleanup otomatis
- Memastikan service expiry siap digunakan

### onClose Hook
- Menghentikan scheduler cleanup
- Graceful shutdown semua proses

## Configuration Integration
Menggunakan konfigurasi dari `src/config/index.js`:
- `qris.cleanupIntervalMinutes` - Interval cleanup (default: 60 menit)

## Methods

### startExpiryCleanup()
Memulai proses cleanup otomatis berdasarkan interval konfigurasi.

### stopExpiryCleanup()
Menghentikan proses cleanup otomatis.

## Fastify Decorators
Menambahkan decorator ke Fastify instance:
- `fastify.qrisExpiryService` - Instance dari QRIS Expiry Service

## Usage in Routes
Plugin menyediakan akses ke expiry service di seluruh route:

```javascript
// Di route handler
const expiryInfo = await request.server.qrisExpiryService.checkExpiry(transactionId);
```

## Error Handling
- Plugin error saat registrasi
- Scheduler initialization errors
- Cleanup process errors
- Graceful error recovery

## Integration with Other Plugins
- Bergantung pada database plugin untuk koneksi database
- Bekerja sama dengan logging plugin untuk logging

## Performance Considerations
- Scheduler berjalan di background
- Cleanup tidak memblokir operasi utama
- Resource usage minimal