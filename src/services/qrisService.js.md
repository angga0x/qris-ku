# QRIS Service Documentation

## Overview
QRIS Service adalah komponen utama yang bertanggung jawab untuk menghasilkan QRIS (Quick Response Code Indonesian Standard) dinamis dengan fitur expiry time dan unique code generation.

## Features
- QRIS dynamic code generation dengan format EMV
- Smart unique code generation berdasarkan nominal
- Fee calculation dan final amount
- Transaction ID generation dengan timestamp
- Expiry time calculation

## Dependencies
- `src/config/index.js` - Konfigurasi sistem
- `src/database/databaseService.js` - Database operations

## Methods

### generateQris(nominal, expiryMinutes)
Generate QRIS code dengan parameter yang ditentukan.

**Parameters:**
- `nominal` (number): Jumlah nominal transaksi dalam Rupiah
- `expiryMinutes` (number, optional): Waktu expiry dalam menit (default: 15)

**Returns:**
```javascript
{
  transactionId: string,
  nominal: number,
  fee: number,
  uniqueCents: number,
  finalAmount: number,
  payload: string,
  expiresAt: Date
}
```

**Smart Unique Code Algorithm:**
- Untuk nominal ≤ Rp.1.000: Unique code 1-9
- Untuk nominal ≤ Rp.10.000: Unique code 1-50
- Untuk nominal > Rp.10.000: Unique code 1-99

### generateTransactionId(nominal, uniqueCents)
Generate transaction ID dengan format: TRX-TIMESTAMP-NOMINAL-UNIQUE

### calculateFee(amount)
Calculate fee berdasarkan konfigurasi persentase

### formatAmount(amount)
Format amount ke format QRIS (12 digit)

### generatePayload(transactionId, finalAmount)
Generate EMV QRIS payload dengan format:
- Merchant ID
- Transaction ID
- Amount
- Currency code
- Country code
- CRC

## Database Integration
Menyimpan transaksi ke database dengan field:
- transactionId (primary key)
- nominal
- fee
- uniqueCents
- finalAmount
- payload
- status (default: 'pending')
- createdAt
- expiresAt
- lastChecked (null)
- gatewayReference (null)
- issuerName (null)
- customerName (null)
- reference (null)

## Error Handling
- Validasi nominal minimum (≥ 1000)
- Validasi expiry time (1-1440 menit)
- Database error handling
- Unique code collision handling