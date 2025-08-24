# Polling Service Documentation

## Overview
Polling Service mengelola proses polling berkala terhadap API eksternal untuk mendeteksi transaksi baru dan menyinkronkannya dengan database lokal.

## Features
- Polling berkala setiap 5 detik
- Deteksi transaksi baru
- Sinkronisasi status transaksi
- Manajemen retry dan error handling
- Tandai transaksi sebagai sudah diproses

## Dependencies
- `src/services/externalApiService.js` - External API integration
- `src/database/databaseService.js` - Database operations
- `src/config/index.js` - Polling configuration

## Methods

### startPolling()
Mulai proses polling berkala.

### stopPolling()
Hentikan proses polling.

### pollTransactions()
Eksekusi polling sekali untuk mendapatkan transaksi baru.

**Returns:**
```javascript
{
  success: boolean,
  newTransactions: Array,
  processed: number,
  errors: Array
}
```

### syncExternalTransactions()
Sinkronisasi transaksi eksternal dengan transaksi lokal.

**Process:**
1. Ambil transaksi dari API eksternal (hari ini)
2. Simpan ke database external_transactions
3. Tandai transaksi baru (is_new = 1)
4. Update status transaksi lokal jika ditemukan

### getPollingStats()
Ambil statistik polling.

**Returns:**
```javascript
{
  total: number,
  new: number,
  processed: number,
  byStatus: {
    success: number,
    pending: number,
    failed: number
  },
  pollingStatus: {
    isRunning: boolean,
    retryCount: number
  }
}
```

### getNewTransactions()
Ambil transaksi baru yang belum diproses.

**Returns:**
Array of new transactions

### markTransactionsAsProcessed(tranids)
Tandai transaksi sebagai sudah diproses.

**Parameters:**
- `tranids` (Array): Array of transaction IDs

**Returns:**
```javascript
{
  success: boolean,
  processed: number
}
```

## Configuration
Polling dikonfigurasi melalui environment variables:
- `POLLING_ENABLED` - Enable/disable polling
- `POLLING_INTERVAL` - Interval polling dalam ms (default: 5000)
- `POLLING_MAX_RETRIES` - Maksimal retry (default: 3)
- `POLLING_RETRY_DELAY` - Delay retry dalam ms (default: 2000)

## Database Integration
Menggunakan tabel `external_transactions` dengan field:
- `tranid` (primary key)
- `date_created`
- `amount`
- `status`
- `invoice_id`
- `date_settlement`
- `issuer_name`
- `customer_name`
- `rrn`
- `info`
- `synced_at`
- `is_new` (1 = baru, 0 = sudah diproses)

## Error Handling
- Network errors
- API errors
- Database errors
- Retry mechanism
- Graceful degradation

## Scheduler
Polling dijalankan setiap 5 detik (konfigurasi default) untuk:
- Mengambil transaksi baru dari API
- Menyinkronkan status dengan database lokal
- Memperbarui statistik polling