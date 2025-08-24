# Plugins Index Documentation

## Overview
Plugins Index adalah file yang mengelola registrasi dan inisialisasi semua Fastify plugins dalam urutan yang benar berdasarkan dependencies.

## Plugin Registration Order
Plugins didaftarkan dalam urutan tertentu untuk memastikan dependencies tersedia:

```javascript
// 1. Logging plugin (pertama untuk capture semua logs)
await fastify.register(require('./logging'));

// 2. Database plugin (dibutuhkan oleh hampir semua plugin lain)
await fastify.register(require('./database'));

// 3. Polling plugin (bergantung pada database)
await fastify.register(require('./polling'));

// 4. QRIS Expiry plugin (bergantung pada database)
await fastify.register(require('./qrisExpiry'));
```

## Plugin Dependencies

### Logging Plugin
- Tidak memiliki dependencies
- Harus didaftarkan pertama untuk capture semua logs

### Database Plugin
- Tidak memiliki dependencies
- Dibutuhkan oleh hampir semua plugin dan service lain
- Menyediakan koneksi database dan migrasi skema

### Polling Plugin
- Dependencies: Database plugin
- Menggunakan database service untuk menyimpan transaksi eksternal
- Harus didaftarkan setelah database plugin

### QRIS Expiry Plugin
- Dependencies: Database plugin
- Menggunakan database service untuk manajemen expiry
- Harus didaftarkan setelah database plugin

## Fastify Decorator Availability
Setelah registrasi, decorator berikut tersedia di Fastify instance:

```javascript
// Dari database plugin
fastify.db

// Dari polling plugin
fastify.pollingService

// Dari qrisExpiry plugin
fastify.qrisExpiryService
```

## Error Handling
Jika registrasi plugin gagal, aplikasi akan menghentikan startup dengan error message yang jelas:

```javascript
try {
  await fastify.register(require('./logging'));
} catch (error) {
  console.error('Failed to register logging plugin:', error);
  process.exit(1);
}
```

## Plugin Configuration
Setiap plugin dapat menerima options, meskipun saat ini tidak digunakan:

```javascript
await fastify.register(require('./database'), {
  // Plugin specific options jika diperlukan
});
```

## Lifecycle Integration
Semua plugins berintegrasi dengan Fastify lifecycle:

### onReady Hooks
- Database plugin: Inisialisasi koneksi dan migrasi
- Polling plugin: Mulai polling jika diaktifkan
- QRIS Expiry plugin: Mulai scheduler cleanup

### onClose Hooks
- Database plugin: Tutup koneksi database
- Polling plugin: Hentikan polling
- QRIS Expiry plugin: Hentikan scheduler cleanup

## Extensibility
Untuk menambahkan plugin baru:

1. Buat file plugin di `src/plugins/`
2. Tambahkan registrasi di `src/plugins/index.js`
3. Pastikan urutan registrasi sesuai dependencies
4. Tambahkan decorator jika diperlukan

## Plugin Isolation
Setiap plugin:
- Memiliki scope sendiri
- Tidak mengubah global state secara langsung
- Berkomunikasi melalui Fastify instance decorators
- Mengikuti Fastify plugin pattern

## Testing Considerations
Untuk testing plugin secara terpisah:
- Mock dependencies yang diperlukan
- Test lifecycle hooks secara individual
- Verifikasi decorator availability
- Test error handling paths

## Performance Considerations
- Registrasi plugin dilakukan sekali saat startup
- Tidak ada overhead runtime untuk registrasi
- Plugins diinisialisasi secara parallel jika memungkinkan
- Dependencies diselesaikan sebelum inisialisasi