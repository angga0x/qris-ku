# QR Image Service Documentation

## Overview
QR Image Service bertanggung jawab untuk menghasilkan, menyimpan, dan mengelola gambar QR code dari QRIS payload.

## Features
- QR code image generation dengan berbagai format (PNG, Data URL, Buffer)
- File management dengan penyimpanan terstruktur
- Cleanup otomatis untuk file lama
- Support berbagai ukuran gambar

## Dependencies
- `qrcode` - Library untuk generate QR code
- `fs/promises` - File system operations
- `path` - Path manipulation
- `src/config/index.js` - Konfigurasi sistem

## Methods

### generateQRImage(payload, options)
Generate QR code image dari payload.

**Parameters:**
- `payload` (string): QRIS payload string
- `options` (object, optional):
  - `width` (number): Lebar gambar dalam pixel (default: 300, range: 100-1000)
  - `format` (string): Format output ('png', 'dataurl', 'buffer') (default: 'png')
  - `transactionId` (string): Transaction ID untuk naming file (optional)

**Returns:**
- Untuk format 'png': Path file gambar
- Untuk format 'dataurl': Data URL string
- Untuk format 'buffer': Buffer data

### saveQRImage(payload, transactionId, width)
Generate dan simpan QR code image ke file system.

**Parameters:**
- `payload` (string): QRIS payload string
- `transactionId` (string): Transaction ID untuk naming file
- `width` (number): Lebar gambar dalam pixel

**Returns:**
```javascript
{
  filename: string,
  filePath: string,
  absolutePath: string,
  size: number,
  format: 'png'
}
```

### getQRImageInfo(filename)
Dapatkan informasi file QR image.

**Parameters:**
- `filename` (string): Nama file QR image

**Returns:**
```javascript
{
  filename: string,
  relativePath: string,
  size: number,
  created: Date,
  modified: Date,
  downloadUrl: string
}
```

### listQRImages(options)
List semua QR image files.

**Parameters:**
- `options` (object, optional):
  - `limit` (number): Jumlah maksimal hasil (default: 50)
  - `offset` (number): Pagination offset (default: 0)

**Returns:**
```javascript
{
  files: Array,
  total: number,
  count: number,
  offset: number,
  limit: number
}
```

### deleteQRImage(filename)
Hapus file QR image.

**Parameters:**
- `filename` (string): Nama file yang akan dihapus

### cleanupOldImages(days)
Bersihkan file QR image yang lebih lama dari jumlah hari tertentu.

**Parameters:**
- `days` (number): Jumlah hari untuk retention

**Returns:**
```javascript
{
  deleted: number,
  remaining: number
}
```

## File Structure
Gambar QR disimpan dalam folder `QR/` dengan naming convention:
`qris_{transactionId}_{timestamp}.png`

Contoh: `QR/qris_TRX-1756021234567-100000-25_2025-08-24T08-30-00-000Z.png`

## Error Handling
- Validasi ukuran gambar (100-1000px)
- File system permission errors
- File not found errors
- QR code generation errors