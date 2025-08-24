# Polling Plugin Documentation

## Overview
Polling Plugin adalah Fastify plugin yang mengelola lifecycle external API polling service, termasuk inisialisasi, start/stop polling, dan graceful shutdown.

## Features
- Inisialisasi polling service saat aplikasi start
- Manajemen proses polling berkala
- Integrasi dengan Fastify lifecycle
- Graceful shutdown

## Dependencies
- `src/services/pollingService.js` - Polling service
- `src/config/index.js` - Polling configuration

## Plugin Registration
Plugin didaftarkan di `src/plugins/index.js`:

```javascript
await fastify.register(require('./polling'));
```

## Configuration
Menggunakan konfigurasi dari `src/config/index.js`:
- `polling.enabled` - Enable/disable polling (default: true)
- `polling.interval` - Polling interval dalam ms (default: 5000)
- `polling.maxRetries` - Maksimal retry (default: 3)
- `polling.retryDelay` - Delay retry dalam ms (default: 2000)

## Lifecycle Management

### onReady Hook
- Memulai polling jika diaktifkan dalam konfigurasi
- Memastikan service polling siap digunakan

### onClose Hook
- Menghentikan polling process
- Graceful shutdown semua proses polling

## Methods

### startPolling()
Memulai proses polling berkala jika belum berjalan.

### stopPolling()
Menghentikan proses polling berkala.

## Fastify Decorators
Menambahkan decorator ke Fastify instance:
- `fastify.pollingService` - Instance dari Polling Service

## Usage in Routes
Plugin menyediakan akses ke polling service di seluruh route:

```javascript
// Di route handler
const pollingStats = await request.server.pollingService.getPollingStats();
```

## Error Handling
- Plugin error saat registrasi
- Polling initialization errors
- Network errors
- API errors
- Graceful error recovery

## Integration with Other Plugins
- Bergantung pada database plugin untuk koneksi database
- Bergantung pada external API service
- Bekerja sama dengan logging plugin untuk logging

## Performance Considerations
- Polling berjalan di background dengan interval 5 detik
- Polling tidak memblokir operasi utama
- Resource usage minimal
- Efficient retry mechanism

## Manual Control
Polling dapat dikontrol secara manual melalui API endpoints:
- `POST /api/polling/start` - Mulai polling
- `POST /api/polling/stop` - Hentikan polling
- `POST /api/polling/poll-now` - Trigger polling manual