# Routes Index Documentation

## Overview
Routes Index adalah file yang mengelola registrasi dan inisialisasi semua route modules dalam aplikasi QRIS, memastikan struktur yang terorganisir dan maintainable.

## Route Registration Structure
Routes didaftarkan dalam struktur modular berdasarkan domain:

```javascript
// QRIS Generation Routes
fastify.register(require('./qris'), { prefix: '/api' });

// Transaction Management Routes
fastify.register(require('./transactions'), { prefix: '/api' });

// QR Image Management Routes
fastify.register(require('./qrImage'), { prefix: '/api' });

// Polling Management Routes
fastify.register(require('./polling'), { prefix: '/api/polling' });

// QRIS Expiry Management Routes
fastify.register(require('./qrisExpiry'), { prefix: '/api/qris-expiry' });
```

## Route Modules

### 1. QRIS Routes (`/api`)
- `POST /generate-qris` - Generate QRIS code dengan expiry
- Mengintegrasikan QRIS service, QR image service, dan expiry validation

### 2. Transactions Routes (`/api`)
- `GET /check-transaction/:transactionId` - Cek status transaksi
- `POST /create-transaction` - Buat reference transaksi
- `GET /transactions` - Ambil semua transaksi lokal
- `GET /external-transactions` - Ambil transaksi eksternal
- `GET /find-transaction/:invoiceId` - Cari transaksi berdasarkan invoice

### 3. QR Image Routes (`/api`)
- `GET /qr-image/:filename` - Download QR image
- `GET /qr-images` - List QR images
- `DELETE /qr-image/:filename` - Hapus QR image
- `POST /qr-images/cleanup` - Cleanup old images
- `POST /generate-qr-image` - Generate QR image dari payload
- `POST /generate-qr-dataurl` - Generate QR sebagai data URL

### 4. Polling Routes (`/api/polling`)
- `GET /status` - Cek status polling
- `POST /start` - Mulai polling
- `POST /stop` - Hentikan polling
- `POST /poll-now` - Trigger polling manual
- `GET /external-transactions-local` - Ambil transaksi eksternal lokal
- `GET /new-transactions` - Ambil transaksi baru
- `POST /mark-transactions-processed` - Tandai transaksi diproses
- `GET /stats` - Ambil statistik polling

### 5. QRIS Expiry Routes (`/api/qris-expiry`)
- `GET /check/:transactionId` - Cek status expiry
- `GET /expired` - Ambil transaksi expired
- `GET /expiring-soon` - Ambil transaksi akan expired
- `POST /mark-expired` - Tandai transaksi expired
- `POST /extend/:transactionId` - Perpanjang expiry
- `POST /cleanup` - Cleanup transaksi expired
- `GET /statistics` - Ambil statistik expiry
- `POST /start-cleanup` - Mulai cleanup otomatis
- `POST /stop-cleanup` - Hentikan cleanup otomatis

## Route Dependencies
Setiap route module bergantung pada service dan plugin yang sesuai:

### QRIS Routes Dependencies
- `qrisService` - Untuk generate QRIS
- `qrImageService` - Untuk generate QR images
- `qrisExpiryService` - Untuk validasi expiry
- `validation schemas` - Untuk input validation

### Transactions Routes Dependencies
- `databaseService` - Untuk query transaksi
- `qrisExpiryService` - Untuk validasi expiry
- `externalApiService` - Untuk query transaksi eksternal
- `validation schemas` - Untuk input validation

### QR Image Routes Dependencies
- `qrImageService` - Untuk operasi QR images
- `validation schemas` - Untuk input validation

### Polling Routes Dependencies
- `pollingService` - Untuk operasi polling
- `databaseService` - Untuk query transaksi eksternal
- `validation schemas` - Untuk input validation

### QRIS Expiry Routes Dependencies
- `qrisExpiryService` - Untuk operasi expiry
- `databaseService` - Untuk query transaksi
- `validation schemas` - Untuk input validation

## Route Prefixes
Prefix digunakan untuk mengorganisir routes:

- `/api` - Routes utama untuk QRIS generation dan transaksi
- `/api/polling` - Routes untuk manajemen polling
- `/api/qris-expiry` - Routes untuk manajemen expiry

## Error Handling
Setiap route module mengimplementasikan error handling yang konsisten:

```javascript
try {
  // Route logic
} catch (error) {
  request.log.error(error);
  reply.status(500).send({
    success: false,
    error: 'Internal server error'
  });
}
```

## Validation Integration
Semua routes menggunakan Joi validation schemas:

```javascript
fastify.post('/generate-qris', {
  schema: {
    body: generateQrisSchema,
    params: {},
    querystring: {}
  }
}, async (request, reply) => {
  // Handler logic with validated input
});
```

## Security Considerations
Route index memastikan:

- Semua routes menggunakan prefix yang konsisten
- Validasi input diterapkan di semua endpoints
- Error handling tidak mengekspos informasi sensitif
- Rate limiting dapat diterapkan secara konsisten

## Extensibility
Untuk menambahkan route module baru:

1. Buat file route di `src/routes/`
2. Tambahkan registrasi di `src/routes/index.js`
3. Pastikan dependencies tersedia
4. Tambahkan validation schemas jika diperlukan

## Performance Considerations
- Route registration dilakukan sekali saat startup
- Tidak ada overhead runtime untuk registrasi
- Routes diorganisir untuk optimalisasi memory
- Middleware dapat diterapkan secara selektif per route group