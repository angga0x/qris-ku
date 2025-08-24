# QRIS Expiry Service Documentation

## Overview
QRIS Expiry Service mengelola sistem expiry time untuk transaksi QRIS dinamis, termasuk validasi, cleanup otomatis, dan manajemen waktu kedaluwarsa.

## Features
- Validasi expiry time untuk transaksi
- Cleanup otomatis transaksi expired
- Perpanjangan waktu expiry
- Statistik expiry
- Manajemen cleanup scheduler

## Dependencies
- `src/database/databaseService.js` - Database operations
- `src/config/index.js` - Konfigurasi sistem

## Methods

### checkExpiry(transactionId)
Cek status expiry untuk transaksi tertentu.

**Parameters:**
- `transactionId` (string): ID transaksi yang akan dicek

**Returns:**
```javascript
{
  found: boolean,
  expired: boolean,
  transactionId: string,
  status: string,
  createdAt: Date,
  expiresAt: Date,
  timeRemainingMs: number,
  timeRemainingMinutes: number,
  message: string
}
```

### getExpiredTransactions()
Ambil semua transaksi yang sudah expired.

**Returns:**
Array of expired transactions

### getExpiringSoonTransactions(warningMinutes)
Ambil transaksi yang akan expired dalam waktu dekat.

**Parameters:**
- `warningMinutes` (number): Menit sebelum expired untuk warning (default: 5)

**Returns:**
Array of expiring soon transactions

### markExpiredTransactions()
Tandai transaksi expired secara manual.

**Returns:**
```javascript
{
  marked: number
}
```

### extendExpiry(transactionId, additionalMinutes)
Perpanjang waktu expiry transaksi.

**Parameters:**
- `transactionId` (string): ID transaksi
- `additionalMinutes` (number): Menit tambahan

**Returns:**
```javascript
{
  success: boolean,
  extended: boolean,
  transactionId: string,
  newExpiryTime: Date,
  additionalMinutes: number
}
```

### cleanupOldExpiredTransactions(daysOld)
Bersihkan transaksi expired yang sudah lama.

**Parameters:**
- `daysOld` (number): Hari untuk retention

**Returns:**
```javascript
{
  deleted: number
}
```

### getExpiryStatistics()
Ambil statistik expiry transaksi.

**Returns:**
```javascript
{
  total: number,
  active: number,
  expired: number,
  pendingExpired: number,
  paid: number,
  expiryMinutes: number,
  cleanupIntervalMinutes: number
}
```

### startAutomaticCleanup()
Mulai proses cleanup otomatis berdasarkan interval konfigurasi.

### stopAutomaticCleanup()
Hentikan proses cleanup otomatis.

## Database Integration
Menggunakan field `expiresAt` dalam tabel `transactions` untuk:
- Validasi waktu expiry
- Query transaksi expired
- Update waktu expiry baru
- Cleanup transaksi lama

## Scheduler
Cleanup otomatis dijalankan setiap 60 menit (konfigurasi default) untuk:
- Menandai transaksi expired
- Menghapus transaksi expired lama
- Memperbarui statistik

## Error Handling
- Transaction not found
- Invalid expiry time
- Database errors
- Scheduler errors