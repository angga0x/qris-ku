# Transactions Routes Documentation

## Overview
Transactions Routes mengelola endpoint-endpoint untuk manajemen transaksi lokal, termasuk pengecekan status dengan validasi expiry dan integrasi dengan transaksi eksternal.

## Base Path
`/api`

## Routes

### GET /check-transaction/:transactionId
Cek status transaksi dengan validasi expiry.

**Parameters:**
- `transactionId` (path): ID transaksi yang akan dicek

**Response (Paid/Success):**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "status": "success",
    "nominal": 100000,
    "finalAmount": 100725,
    "lastChecked": "2025-08-24T08:45:00.000Z",
    "rrn": "29a903f95617",
    "issuerName": "BNI",
    "customerName": "Sdr ANGGA PRATAMA"
  }
}
```

**Response (Pending/Active):**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "status": "pending",
    "nominal": 100000,
    "finalAmount": 100725,
    "createdAt": "2025-08-24T08:30:00.000Z",
    "expiresAt": "2025-08-24T08:45:00.000Z"
  }
}
```

**Response (Expired):**
```json
{
  "success": false,
  "error": "Transaksi telah kedaluwarsa",
  "expiryInfo": {
    "found": true,
    "expired": true,
    "transactionId": "TRX-1756021234567-100000-25",
    "expiresAt": "2025-08-24T08:45:00.000Z",
    "timeRemainingMs": 0,
    "message": "Transaction has expired"
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "error": "Transaksi tidak ditemukan"
}
```

### POST /create-transaction
Buat reference untuk transaksi yang sudah di-generate.

**Request Body:**
```json
{
  "transactionId": "TRX-1756021234567-100000-25",
  "amount": 100725
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "reference": "REF-20250824-123456"
  }
}
```

### GET /transactions
Ambil semua transaksi lokal.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "transactionId": "TRX-1756021234567-100000-25",
      "nominal": 100000,
      "status": "pending",
      "createdAt": "2025-08-24T08:30:00.000Z",
      "expiresAt": "2025-08-24T08:45:00.000Z"
    }
  ]
}
```

### GET /external-transactions
Ambil transaksi dari API eksternal dengan filter.

**Query Parameters:**
- `dateStart`: Tanggal mulai (YYYY-MM-DD)
- `dateEnd`: Tanggal akhir (YYYY-MM-DD)
- `nominal`: Filter nominal
- `customer`: Filter customer
- `issuerName`: Filter issuer
- `status`: Filter status
- `offset`: Pagination offset

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "tranid": "71703771",
      "date_created": "2025-08-24 08:42:32",
      "amount": 10075,
      "status": "success",
      "invoice_id": "TRX-1756021234567-100000-25",
      "issuer_name": "BNI",
      "customer_name": "Sdr ANGGA PRATAMA",
      "rrn": "29a903f95617"
    }
  ]
}
```

### GET /find-transaction/:invoiceId
Cari transaksi berdasarkan invoice ID.

**Parameters:**
- `invoiceId` (path): Invoice ID

**Response (Found):**
```json
{
  "success": true,
  "data": {
    "tranid": "71703771",
    "date_created": "2025-08-24 08:42:32",
    "amount": 10075,
    "status": "success",
    "invoice_id": "TRX-1756021234567-100000-25",
    "issuer_name": "BNI",
    "customer_name": "Sdr ANGGA PRATAMA",
    "rrn": "29a903f95617"
  }
}
```

## Dependencies
- `src/database/databaseService.js` - Database operations
- `src/services/qrisExpiryService.js` - Expiry validation
- `src/services/externalApiService.js` - External API integration
- `src/schemas/validation.js` - Request validation

## Error Handling
- Transaction not found
- Expired transaction access
- Database errors
- External API errors
- Invalid parameters

## Integration Points
- Database service untuk query transaksi lokal
- External API service untuk query transaksi eksternal
- QRIS Expiry service untuk validasi waktu
- Validation schemas untuk input validation

## Process Flow
1. **Check Transaction**: 
   - Validasi input transaction ID
   - Cek transaksi di database lokal
   - Validasi expiry time
   - Jika paid, return detail pembayaran
   - Jika pending dan belum expired, return info transaksi
   - Jika expired, return error dengan info expiry

2. **Create Transaction Reference**:
   - Validasi input
   - Generate reference number
   - Update transaksi di database
   - Return reference

3. **Get All Transactions**:
   - Query semua transaksi dari database
   - Return list dengan pagination

4. **Get External Transactions**:
   - Validasi filter parameters
   - Query transaksi dari database eksternal
   - Return list dengan pagination

5. **Find Transaction by Invoice ID**:
   - Validasi invoice ID
   - Cari transaksi di database eksternal
   - Return detail jika ditemukan