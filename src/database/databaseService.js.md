# Database Service Documentation

## Overview
Database Service mengelola koneksi dan operasi database SQLite untuk sistem QRIS, termasuk migrasi skema, query transaksi, dan manajemen data.

## Features
- Koneksi database SQLite
- Migrasi skema otomatis
- Operasi CRUD untuk transaksi
- Manajemen external transactions
- Database maintenance

## Dependencies
- `sqlite3` - SQLite database driver
- `src/config/index.js` - Database configuration

## Methods

### initializeDatabase()
Inisialisasi koneksi database dan migrasi skema.

### getTransaction(transactionId)
Ambil transaksi berdasarkan ID.

**Parameters:**
- `transactionId` (string): ID transaksi

**Returns:**
Transaction object atau null jika tidak ditemukan

### saveTransaction(transactionData)
Simpan transaksi baru ke database.

**Parameters:**
- `transactionData` (object): Data transaksi
  - `transactionId` (string)
  - `nominal` (number)
  - `fee` (number)
  - `uniqueCents` (number)
  - `finalAmount` (number)
  - `payload` (string)
  - `expiresAt` (Date)

### updateTransactionStatus(transactionId, status, lastChecked)
Update status transaksi.

**Parameters:**
- `transactionId` (string): ID transaksi
- `status` (string): Status baru
- `lastChecked` (Date): Waktu terakhir dicek

### updateTransactionDetails(transactionId, details)
Update detail transaksi setelah pembayaran.

**Parameters:**
- `transactionId` (string): ID transaksi
- `details` (object): Detail pembayaran
  - `gatewayReference` (string)
  - `issuerName` (string)
  - `customerName` (string)
  - `reference` (string)

### getAllTransactions()
Ambil semua transaksi lokal.

**Returns:**
Array of transactions

### saveExternalTransaction(transaction)
Simpan transaksi eksternal ke database.

**Parameters:**
- `transaction` (object): Data transaksi eksternal

### getExternalTransactions(filters)
Ambil transaksi eksternal dengan filter.

**Parameters:**
- `filters` (object, optional):
  - `dateStart` (string)
  - `dateEnd` (string)
  - `nominal` (number)
  - `customer` (string)
  - `issuerName` (string)
  - `status` (string)
  - `offset` (number)

**Returns:**
Array of external transactions

### findExternalTransactionByInvoiceId(invoiceId)
Cari transaksi eksternal berdasarkan invoice ID.

**Parameters:**
- `invoiceId` (string): Invoice ID

**Returns:**
External transaction object atau null

### getNewExternalTransactions()
Ambil transaksi eksternal baru (is_new = 1).

**Returns:**
Array of new external transactions

### markExternalTransactionsAsProcessed(tranids)
Tandai transaksi eksternal sebagai sudah diproses.

**Parameters:**
- `tranids` (Array): Array of transaction IDs

### getExternalTransactionStats()
Ambil statistik transaksi eksternal.

**Returns:**
```javascript
{
  total: number,
  new: number,
  processed: number,
  byStatus: object
}
```

## Schema Migrations

### Transactions Table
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
```

### External Transactions Table
```sql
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
Menambahkan kolom `expiresAt` ke tabel transactions jika belum ada:
```sql
ALTER TABLE transactions ADD COLUMN expiresAt TEXT;
```

## Configuration
Database dikonfigurasi melalui environment variable:
- `DB_PATH` - Path file database (default: ./qris.db)

## Error Handling
- Database connection errors
- Query errors
- Migration errors
- Constraint violations
- File system permissions