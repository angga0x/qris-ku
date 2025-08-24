# QRIS Routes Documentation

## Overview
QRIS Routes mengelola endpoint-endpoint untuk generate QRIS code, termasuk integrasi dengan expiry system dan QR image generation.

## Base Path
`/api`

## Routes

### POST /generate-qris
Generate QRIS code dengan expiry time dan QR image.

**Request Body:**
```json
{
  "nominal": 100000,           // Required: Nominal dalam Rupiah (min: 1000)
  "expiryMinutes": 30,         // Optional: Custom expiry (1-1440 menit)
  "generateImage": true,       // Optional: Generate QR image (default: true)
  "imageWidth": 400           // Optional: QR image width (100-1000px)
}
```

**Response (Success):**
```json
{
  "success": true,
  "data": {
    "transactionId": "TRX-1756021234567-100000-25",
    "nominal": 100000,
    "fee": 700,
    "uniqueCents": 25,
    "finalAmount": 100725,
    "payload": "000201010211266200...",
    "expiresAt": "2025-08-24T09:00:00.000Z",
    "expiryMinutes": 30,
    "qrImage": {
      "filename": "qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "filePath": "QR/qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "absolutePath": "/path/to/QR/qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png",
      "size": 400,
      "format": "png"
    }
  }
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Nominal tidak valid",
  "details": "Nominal harus minimal Rp. 1.000"
}
```

**Validation:**
- `nominal`: Required, number, min 1000
- `expiryMinutes`: Optional, number, 1-1440
- `generateImage`: Optional, boolean
- `imageWidth`: Optional, number, 100-1000

**Process Flow:**
1. Validasi input menggunakan Joi schema
2. Generate QRIS code dengan qrisService
3. Simpan transaksi ke database
4. Generate QR image jika diminta
5. Return response dengan data lengkap

### Dependencies
- `src/services/qrisService.js` - QRIS generation
- `src/services/qrImageService.js` - QR image generation
- `src/schemas/validation.js` - Request validation
- `src/services/qrisExpiryService.js` - Expiry time calculation

### Error Handling
- Input validation errors
- QRIS generation errors
- Database errors
- QR image generation errors
- Expiry time validation errors

### Integration Points
- Database service untuk menyimpan transaksi
- QRIS service untuk generate code
- QR Image service untuk generate image
- Expiry service untuk validasi waktu