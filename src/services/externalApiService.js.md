# External API Service Documentation

## Overview
External API Service bertanggung jawab untuk integrasi dengan API eksternal QRIS, termasuk autentikasi, pengambilan transaksi, dan manajemen koneksi.

## Features
- Autentikasi dengan API eksternal
- Pengambilan transaksi dari API
- Manajemen token dan session
- Error handling dan retry mechanism

## Dependencies
- `node-fetch` - HTTP client
- `src/config/index.js` - Konfigurasi API

## Methods

### authenticate()
Autentikasi dengan API eksternal untuk mendapatkan token.

**Returns:**
```javascript
{
  success: boolean,
  token: string,
  expires_in: number
}
```

### getTransactions(dateStart, dateEnd)
Ambil transaksi dari API eksternal berdasarkan rentang tanggal.

**Parameters:**
- `dateStart` (string): Tanggal mulai (format: YYYY-MM-DD)
- `dateEnd` (string): Tanggal akhir (format: YYYY-MM-DD)

**Returns:**
Array of transaction objects:
```javascript
{
  tranid: string,
  date_created: string,
  amount: number,
  status: string,
  invoice_id: string,
  date_settlement: string,
  issuer_name: string,
  customer_name: string,
  rrn: string,
  info: string
}
```

### findTransactionByInvoiceId(invoiceId)
Cari transaksi berdasarkan invoice ID.

**Parameters:**
- `invoiceId` (string): Invoice ID yang dicari

**Returns:**
Transaction object atau null jika tidak ditemukan

## Configuration
Konfigurasi API diambil dari environment variables:
- `QRIS_INTERCEPT_API_URL` - Base URL API
- `QRIS_INTERCEPT_AUTH_URL` - URL autentikasi
- `QRIS_INTERCEPT_API_TOKEN` - Bearer token
- `QRIS_INTERCEPT_MID` - Merchant ID
- `QRIS_INTERCEPT_EMAIL` - Email untuk login
- `QRIS_INTERCEPT_CLIENT_ID` - Client ID
- `QRIS_INTERCEPT_CLIENT_SECRET` - Client Secret

## Error Handling
- Network errors
- Authentication failures
- API rate limiting
- Invalid responses
- Timeout errors

## Retry Mechanism
- Maksimal 3 retry attempts
- Exponential backoff delay
- Automatic token refresh