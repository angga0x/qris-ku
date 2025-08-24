# QR Image Routes Documentation

## Overview
QR Image Routes mengelola endpoint-endpoint untuk manajemen file QR code image, termasuk download, list, delete, dan cleanup.

## Base Path
`/api`

## Routes

### GET /qr-image/:filename
Download file gambar QR code.

**Parameters:**
- `filename` (path): Nama file QR image

**Response:**
- Binary PNG image file
- Content-Type: image/png
- Status: 200 (Success) atau 404 (Not Found)

**Error Response:**
```json
{
  "success": false,
  "error": "File tidak ditemukan"
}
```

### GET /qr-images
List semua gambar QR yang tersimpan.

**Query Parameters:**
- `limit`: Jumlah maksimal hasil (default: 50, max: 100)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "filename": "qris_TRX-123_2025-08-24T08-30-00.png",
      "relativePath": "QR/qris_TRX-123_2025-08-24T08-30-00.png",
      "size": 15420,
      "created": "2025-08-24T08:30:00.000Z",
      "modified": "2025-08-24T08:30:00.000Z",
      "downloadUrl": "/api/qr-image/qris_TRX-123_2025-08-24T08-30-00.png"
    }
  ],
  "total": 1,
  "count": 1,
  "offset": 0,
  "limit": 50
}
```

### DELETE /qr-image/:filename
Hapus file gambar QR.

**Parameters:**
- `filename` (path): Nama file yang akan dihapus

**Response (Success):**
```json
{
  "success": true,
  "message": "File berhasil dihapus"
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "File tidak ditemukan"
}
```

### POST /qr-images/cleanup
Bersihkan gambar QR yang sudah lama.

**Request Body:**
```json
{
  "days": 7  // Hapus gambar lebih dari 7 hari
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "deleted": 5,
    "remaining": 15
  }
}
```

### POST /generate-qr-image
Generate gambar QR dari payload tertentu.

**Request Body:**
```json
{
  "payload": "000201010211266200...",
  "transactionId": "TRX-123",
  "width": 400
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "filename": "qris_TRX-123_2025-08-24T08-30-00.png",
    "filePath": "QR/qris_TRX-123_2025-08-24T08-30-00.png",
    "absolutePath": "/path/to/QR/qris_TRX-123_2025-08-24T08-30-00.png",
    "size": 400,
    "format": "png"
  }
}
```

### POST /generate-qr-dataurl
Generate QR code sebagai base64 data URL.

**Request Body:**
```json
{
  "payload": "000201010211266200...",
  "width": 400
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "dataURL": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "format": "png",
    "width": 400
  }
}
```

## Dependencies
- `src/services/qrImageService.js` - QR image service
- `src/schemas/validation.js` - Request validation

## Error Handling
- File not found
- Invalid parameters
- File system errors
- QR code generation errors
- Permission errors

## Integration Points
- QR Image Service untuk semua operasi file
- Validation schemas untuk input validation
- File system untuk operasi file

## Process Flow

### Download QR Image
1. Validasi filename parameter
2. Cek keberadaan file
3. Set response headers untuk download
4. Kirim file binary
5. Handle error jika file tidak ditemukan

### List QR Images
1. Validasi query parameters
2. Scan folder QR untuk file images
3. Dapatkan informasi file (size, dates)
4. Implementasi pagination
5. Return list dengan metadata

### Delete QR Image
1. Validasi filename parameter
2. Cek keberadaan file
3. Hapus file dari file system
4. Return success response
5. Handle error jika file tidak ditemukan

### Cleanup Old Images
1. Validasi days parameter
2. Scan folder QR untuk file lama
3. Hapus file yang lebih lama dari threshold
4. Return statistik cleanup
5. Handle file system errors

### Generate QR Image
1. Validasi payload dan parameters
2. Generate QR code image
3. Simpan file ke folder QR
4. Return file information
5. Handle generation errors

### Generate QR Data URL
1. Validasi payload dan parameters
2. Generate QR code image sebagai buffer
3. Convert ke data URL format
4. Return data URL
5. Handle generation errors

## Security Considerations
- Validasi filename untuk mencegah path traversal
- Limit file size untuk mencegah DoS
- Rate limiting untuk image generation
- Permission checking untuk file operations