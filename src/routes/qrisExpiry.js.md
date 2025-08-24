# QRIS Expiry Routes Documentation

## Overview
QRIS Expiry Routes mengelola endpoint-endpoint untuk manajemen expiry system, termasuk pengecekan status, perpanjangan waktu, cleanup, dan statistik.

## Base Path
`/api/qris-expiry`

## Routes

### GET /check/:transactionId
Cek status expiry untuk transaksi tertentu.

**Parameters:**
- `transactionId` (path): ID transaksi yang akan dicek

**Response (Active):**
```json
{
  "success": true,
  "data": {
    "found": true,
    "expired": false,
    "transactionId": "TRX-123",
    "status": "pending",
    "createdAt": "2025-08-24T08:30:00.000Z",
    "expiresAt": "2025-08-24T08:45:00.000Z",
    "timeRemainingMs": 900000,
    "timeRemainingMinutes": 15,
    "message": "Transaction is still valid"
  }
}
```

**Response (Expired):**
```json
{
  "success": true,
  "data": {
    "found": true,
    "expired": true,
    "transactionId": "TRX-123",
    "status": "expired",
    "createdAt": "2025-08-24T08:30:00.000Z",
    "expiresAt": "2025-08-24T08:45:00.000Z",
    "timeRemainingMs": 0,
    "timeRemainingMinutes": 0,
    "message": "Transaction has expired"
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "error": "Transaksi tidak ditemukan",
  "data": {
    "found": false,
    "transactionId": "TRX-123"
  }
}
```

### GET /expired
Ambil semua transaksi yang sudah expired.

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "transactionId": "TRX-123",
      "nominal": 100000,
      "status": "expired",
      "createdAt": "2025-08-24T08:30:00.000Z",
      "expiresAt": "2025-08-24T08:45:00.000Z"
    }
  ]
}
```

### GET /expiring-soon
Ambil transaksi yang akan expired dalam waktu dekat.

**Query Parameters:**
- `warningMinutes`: Menit sebelum expired untuk warning (default: 5)
- `limit`: Jumlah maksimal hasil (default: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "transactionId": "TRX-456",
      "nominal": 50000,
      "status": "pending",
      "createdAt": "2025-08-24T08:40:00.000Z",
      "expiresAt": "2025-08-24T08:55:00.000Z",
      "timeRemainingMs": 150000
    }
  ]
}
```

### POST /mark-expired
Tandai transaksi expired secara manual.

**Response:**
```json
{
  "success": true,
  "data": {
    "marked": 3
  }
}
```

### POST /extend/:transactionId
Perpanjang waktu expiry transaksi.

**Parameters:**
- `transactionId` (path): ID transaksi

**Request Body:**
```json
{
  "additionalMinutes": 30  // Tambah 30 menit
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "extended": true,
    "transactionId": "TRX-123",
    "newExpiryTime": "2025-08-24T09:15:00.000Z",
    "additionalMinutes": 30
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Transaksi sudah expired"
}
```

### POST /cleanup
Bersihkan transaksi expired yang sudah lama.

**Request Body:**
```json
{
  "daysOld": 7  // Hapus transaksi expired > 7 hari
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": 5
  }
}
```

### GET /statistics
Ambil statistik expiry transaksi.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "active": 45,
    "expired": 80,
    "pendingExpired": 5,
    "paid": 20,
    "expiryMinutes": 15,
    "cleanupIntervalMinutes": 60
  }
}
```

### POST /start-cleanup
Mulai proses cleanup otomatis.

**Response:**
```json
{
  "success": true,
  "message": "Automatic cleanup started"
}
```

### POST /stop-cleanup
Hentikan proses cleanup otomatis.

**Response:**
```json
{
  "success": true,
  "message": "Automatic cleanup stopped"
}
```

## Dependencies
- `src/services/qrisExpiryService.js` - Expiry service
- `src/schemas/validation.js` - Request validation

## Error Handling
- Transaction not found
- Invalid parameters
- Expired transaction operations
- Database errors
- Service unavailable

## Integration Points
- QRIS Expiry Service untuk semua operasi expiry
- Database service untuk query transaksi
- Validation schemas untuk input validation