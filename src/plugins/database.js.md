# Database Plugin Documentation

## Overview
Database Plugin adalah Fastify plugin yang mengelola koneksi dan inisialisasi database service, termasuk migrasi skema dan integrasi dengan Fastify lifecycle.

## Features
- Inisialisasi koneksi database saat aplikasi start
- Migrasi skema otomatis
- Integrasi dengan Fastify lifecycle
- Graceful shutdown

## Dependencies
- `src/database/databaseService.js` - Database service
- `src/config/index.js` - Database configuration

## Plugin Registration
Plugin didaftarkan di `src/plugins/index.js`:

```javascript
await fastify.register(require('./database'));
```

## Configuration
Menggunakan konfigurasi dari `src/config/index.js`:
- `database.dbPath` - Path file database (default: ./qris.db)

## Lifecycle Management

### onReady Hook
- Menginisialisasi koneksi database
- Menjalankan migrasi skema
- Memastikan database siap digunakan

### onClose Hook
- Menutup koneksi database
- Graceful shutdown

## Methods

### initializeDatabase()
Menginisialisasi database service dan menjalankan migrasi.

### closeDatabase()
Menutup koneksi database dengan aman.

## Fastify Decorators
Menambahkan decorator ke Fastify instance:
- `fastify.db` - Instance dari Database Service

## Usage in Services
Plugin menyediakan akses ke database service di seluruh aplikasi:

```javascript
// Di service
const db = fastify.db;
const transaction = await db.getTransaction(transactionId);
```

## Database Service Integration
Plugin mengintegrasikan database service yang menyediakan:

### Transaction Operations
- `getTransaction(transactionId)` - Ambil transaksi
- `saveTransaction(transactionData)` - Simpan transaksi baru
- `updateTransactionStatus(transactionId, status)` - Update status
- `updateTransactionDetails(transactionId, details)` - Update detail
- `getAllTransactions()` - Ambil semua transaksi

### External Transaction Operations
- `saveExternalTransaction(transaction)` - Simpan transaksi eksternal
- `getExternalTransactions(filters)` - Ambil transaksi eksternal
- `findExternalTransactionByInvoiceId(invoiceId)` - Cari berdasarkan invoice
- `getNewExternalTransactions()` - Ambil transaksi baru
- `markExternalTransactionsAsProcessed(tranids)` - Tandai sudah diproses
- `getExternalTransactionStats()` - Ambil statistik

## Schema Migrations
Plugin secara otomatis menjalankan migrasi skema:

### Initial Schema
```sql
CREATE TABLE IF NOT EXISTS transactions (
  transactionId TEXT PRIMARY KEY,
  nominal INTEGER,
  fee INTEGER,
  uniqueCents INTEGER,
  finalAmount INTEGER,
  payload TEXT,
  status TEXT,
  createdAt TEXT,
  expiresAt TEXT,
  lastChecked TEXT,
  gatewayReference TEXT,
  issuerName TEXT,
  customerName TEXT,
  reference TEXT
);

CREATE TABLE IF NOT EXISTS external_transactions (
  tranid TEXT PRIMARY KEY,
  date_created TEXT,
  amount REAL,
  status TEXT,
  invoice_id TEXT,
  date_settlement TEXT,
  issuer_name TEXT,
  customer_name TEXT,
  rrn TEXT,
  info TEXT,
  synced_at TEXT,
  is_new INTEGER DEFAULT 1
);
```

### Migration for expiresAt Column
Menambahkan kolom `expiresAt` jika belum ada:
```sql
ALTER TABLE transactions ADD COLUMN expiresAt TEXT;
```

## Error Handling
- Plugin error saat registrasi
- Database connection errors
- Migration errors
- Query errors
- Graceful error recovery

## Integration with Other Plugins
- Digunakan oleh hampir semua service dan plugin lain
- Bekerja sama dengan logging plugin untuk logging
- Bergantung pada config plugin untuk konfigurasi

## Performance Considerations
- Koneksi database diinisialisasi sekali saat startup
- Prepared statements untuk query yang sering digunakan
- Connection pooling untuk efisiensi
- Graceful handling untuk koneksi yang lambat

## Security Considerations
- File database dilindungi permission
- Prepared statements mencegah SQL injection
- Tidak mengekspos koneksi database ke client
- Validasi path database untuk mencegah path traversal