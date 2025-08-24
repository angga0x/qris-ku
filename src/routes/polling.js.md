# Polling Routes Documentation

## Overview
Polling Routes mengelola endpoint-endpoint untuk manajemen external API polling service, termasuk status checking, control, dan statistik.

## Base Path
`/api/polling`

## Routes

### GET /status
Cek status service polling.

**Response:**
```json
{
  "success": true,
  "data": {
    "isRunning": true,
    "retryCount": 0,
    "interval": 5000,
    "enabled": true
  }
}
```

### POST /start
Mulai polling service.

**Response:**
```json
{
  "success": true,
  "message": "Polling service started"
}
```

### POST /stop
Hentikan polling service.

**Response:**
```json
{
  "success": true,
  "message": "Polling service stopped"
}
```

### POST /poll-now
Trigger polling manual sekali.

**Response:**
```json
{
  "success": true,
  "data": {
    "newTransactions": 3,
    "processed": 2,
    "errors": 0
  }
}
```

### GET /external-transactions-local
Ambil transaksi eksternal dari database lokal.

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50, max: 100)
- `offset`: Pagination offset (default: 0)
- `status`: Filter status
- `issuer_name`: Filter issuer
- `is_new`: Filter transaksi baru (true/false)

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
      "rrn": "29a903f95617",
      "synced_at": "2025-08-24T08:42:35.000Z",
      "is_new": 1
    }
  ],
  "total": 25,
  "count": 1,
  "offset": 0,
  "limit": 50
}
```

### GET /new-transactions
Ambil transaksi baru yang belum diproses.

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
      "rrn": "29a903f95617",
      "synced_at": "2025-08-24T08:42:35.000Z",
      "is_new": 1
    }
  ]
}
```

### POST /mark-transactions-processed
Tandai transaksi sebagai sudah diproses.

**Request Body:**
```json
{
  "tranids": ["71703771", "71703756", "71703710"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "processed": 3
  }
}
```

### GET /stats
Ambil statistik polling.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 25,
    "new": 3,
    "processed": 22,
    "byStatus": {
      "success": 20,
      "pending": 3,
      "failed": 2
    },
    "pollingStatus": {
      "isRunning": true,
      "retryCount": 0
    }
  }
}
```

## Dependencies
- `src/services/pollingService.js` - Polling service
- `src/schemas/validation.js` - Request validation

## Error Handling
- Service not initialized
- Invalid parameters
- Database errors
- External API errors
- Permission errors

## Integration Points
- Polling Service untuk semua operasi polling
- Database service untuk query transaksi eksternal
- Validation schemas untuk input validation

## Process Flow

### Get Polling Status
1. Query status polling service
2. Return status information
3. Handle service not running

### Start Polling
1. Validasi apakah polling sudah berjalan
2. Mulai polling process
3. Return success response
4. Handle errors

### Stop Polling
1. Validasi apakah polling sedang berjalan
2. Hentikan polling process
3. Return success response
4. Handle errors

### Poll Now
1. Trigger polling manual sekali
2. Sync transaksi dengan database
3. Return statistik hasil polling
4. Handle API errors

### Get External Transactions (Local)
1. Validasi query parameters
2. Query transaksi eksternal dari database
3. Implementasi filter dan pagination
4. Return list transaksi

### Get New Transactions
1. Query transaksi dengan is_new = 1
2. Return list transaksi baru
3. Handle empty results

### Mark Transactions as Processed
1. Validasi array tranids
2. Update is_new flag di database
3. Return jumlah transaksi yang diproses
4. Handle database errors

### Get Polling Statistics
1. Query semua transaksi eksternal
2. Hitung statistik berdasarkan status
3. Gabungkan dengan polling status
4. Return statistik lengkap

## Security Considerations
- Rate limiting untuk control endpoints
- Validasi input untuk mencegah injection
- Permission checking untuk administrative actions